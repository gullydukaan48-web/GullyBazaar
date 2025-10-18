
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { Order, Address, User, CartItem } from '@/lib/types';
import { useFirebase, useUser as useFirebaseUser } from '@/firebase/provider'; // Corrected import
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut,
    RecaptchaVerifier,
    signInWithPhoneNumber,
    ConfirmationResult,
    type Auth,
    type User as FirebaseUser
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, arrayUnion, addDoc, collection, getDocs, query, where, limit } from 'firebase/firestore';
import { FirestorePermissionError } from '@/firebase/errors';
import { errorEmitter } from '@/firebase/error-emitter';

export type UserType = 'customer' | 'dukaan' | 'delivery' | 'admin';

// Re-export User type to be used in other components
export type { User };

// Extend window type for recaptchaVerifier
declare global {
  interface Window {
    recaptchaVerifier?: RecaptchaVerifier;
    grecaptcha?: any;
  }
}

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  auth: Auth | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (details: Omit<User, 'id' | 'addresses' | 'cart'>, password: string) => Promise<FirebaseUser | undefined>;
  logout: () => Promise<void>;
  addAddress: (address: Address) => Promise<void>;
  updateAddress: (index: number, address: Address) => Promise<void>;
  removeAddress: (index: number) => Promise<void>;
  addOrder: (order: Omit<Order, 'id'>) => Promise<void>;
  updateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>;
  updateUser: (details: Partial<User>) => Promise<void>;
  signInWithPhone: (phoneNumber: string, appVerifier: RecaptchaVerifier) => Promise<ConfirmationResult>;
  verifyOtp: (confirmationResult: ConfirmationResult, otp: string, role: UserType) => Promise<User>;
  setupRecaptcha: () => RecaptchaVerifier;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// This function simulates a server-side update.
// In a production app, this would be a Cloud Function triggered by a Dukaan user document update.
async function updateServiceablePincodes(firestore: any, pincode: string) {
  if (!firestore) return;
  
  const configDocRef = doc(firestore, 'publicConfig', 'serviceablePincodes');
  
  try {
    // Atomically add the new pincode to the array of serviceable pincodes.
    // arrayUnion prevents duplicates.
    await updateDoc(configDocRef, {
      pincodes: arrayUnion(pincode)
    });
    console.log(`Pincode ${pincode} added to serviceable list.`);
  } catch (e) {
    // If the document doesn't exist, create it.
    if ((e as any).code === 'not-found') {
      try {
        await setDoc(configDocRef, { pincodes: [pincode] });
        console.log(`Created serviceable pincodes list with pincode: ${pincode}`);
      } catch (createError) {
        console.error("Failed to create serviceable pincodes document:", createError);
      }
    } else {
      console.error("Failed to update serviceable pincodes:", e);
    }
  }
}


export function AuthProvider({ children }: { children: ReactNode }) {
  const { auth, firestore } = useFirebase();
  const { user: fbUser, isUserLoading: isAuthLoading } = useFirebaseUser();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const mergeLocalCartWithUserCart = (localCart: CartItem[], userCart: CartItem[]): CartItem[] => {
    const combined = [...userCart];
    localCart.forEach(localItem => {
        const existingIndex = combined.findIndex(userItem => userItem.id === localItem.id);
        if (existingIndex !== -1) {
            // Item exists, update quantity (respecting stock)
            const newQuantity = combined[existingIndex].quantity + localItem.quantity;
            combined[existingIndex].quantity = Math.min(newQuantity, combined[existingIndex].stock);
        } else {
            // Item doesn't exist, add it
            combined.push(localItem);
        }
    });
    return combined;
  };

  const createUserProfile = async (fbUser: FirebaseUser, additionalDetails: Omit<User, 'id' | 'addresses' | 'cart'>) => {
    if (!firestore) return;
    const userDocRef = doc(firestore, 'users', fbUser.uid);
    const newUser: User = {
        id: fbUser.uid,
        ...additionalDetails,
        email: fbUser.email || additionalDetails.email,
        phone: fbUser.phoneNumber || additionalDetails.phone,
        addresses: [],
        cart: [],
    };

    // Use non-blocking write with error handling
    setDoc(userDocRef, newUser)
      .then(async () => {
        setUser(newUser);
        if ((newUser.type === 'dukaan' || newUser.type === 'delivery') && newUser.pincode) {
            await updateServiceablePincodes(firestore, newUser.pincode);
        }
      })
      .catch(serverError => {
        const permissionError = new FirestorePermissionError({
            path: userDocRef.path,
            operation: 'create',
            requestResourceData: newUser,
        });
        errorEmitter.emit('permission-error', permissionError);
        // Re-throwing is important to stop further execution like redirects
        throw permissionError;
    });
  }

  const findOrCreateUserForPhoneAuth = async (fbUser: FirebaseUser, role: UserType): Promise<User> => {
    if (!firestore) throw new Error("Firestore not initialized.");
    const userDocRef = doc(firestore, 'users', fbUser.uid);
    const userDoc = await getDoc(userDocRef);

    if (userDoc.exists()) {
        return { id: userDoc.id, ...userDoc.data() } as User;
    } else {
        // User does not exist, create a new profile.
        // For phone auth, we need to prompt for more details in a real app.
        // Here, we'll create a minimal profile.
        const newUserDetails: Omit<User, 'id' | 'addresses' | 'cart'> = {
            name: `User ${fbUser.uid.slice(0, 5)}`,
            email: fbUser.email || '',
            phone: fbUser.phoneNumber || '',
            pincode: '', // Should be prompted post-signup
            type: role,
        };
        // This function now handles its own errors and is non-blocking
        await createUserProfile(fbUser, newUserDetails); 
        
        // We can't immediately get the doc, so we'll construct the user object optimistically
        const optimisticUser: User = {
            id: fbUser.uid,
            ...newUserDetails,
            addresses: [],
            cart: [],
        };
        return optimisticUser;
    }
  };
  
  useEffect(() => {
    if (isAuthLoading || !firestore) {
        setIsLoading(true);
        return;
    }

    const handleUserChange = async () => {
        if (fbUser) {
            const userDocRef = doc(firestore, 'users', fbUser.uid);
            const userDoc = await getDoc(userDocRef);
            if (userDoc.exists()) {
                let userData = { id: userDoc.id, ...userDoc.data() } as User;
                
                const localCartString = localStorage.getItem('gullybazaar-cart-anonymous');
                if (localCartString) {
                    const localCart = JSON.parse(localCartString) as CartItem[];
                    if (localCart.length > 0) {
                        const mergedCart = mergeLocalCartWithUserCart(localCart, userData.cart || []);
                        userData.cart = mergedCart;
                        await updateDoc(userDocRef, { cart: mergedCart });
                        localStorage.removeItem('gullybazaar-cart-anonymous');
                    }
                }
                
                setUser(userData);
            } else {
                 const isKnownAdmin = fbUser.email === 'admin@gullybazaar.com';
                 if (isKnownAdmin) {
                    const adminDetails = { 
                        name: 'Admin', 
                        email: fbUser.email!,
                        phone: '',
                        pincode: '',
                        type: 'admin' as UserType 
                    };
                    await createUserProfile(fbUser, adminDetails);
                 } else if (fbUser.providerData[0].providerId === 'phone') {
                    // This is a phone auth user, but their profile isn't created yet.
                    // This case is handled during the OTP verification flow.
                    console.log("Phone user authenticated, profile will be created/fetched after OTP verification.");
                 } else {
                    console.log("User authenticated but profile document not found. It might be in the process of being created.");
                 }
            }
        } else {
            setUser(null);
        }
        setIsLoading(false);
    }
    
    handleUserChange();
  }, [fbUser, isAuthLoading, firestore]);

  const register = async (details: Omit<User, 'id' | 'addresses' | 'cart'>, password: string): Promise<FirebaseUser | undefined> => {
    if (!auth || !firestore) throw new Error("Firebase not initialized");
    
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, details.email, password);
        const fbUser = userCredential.user;
        await createUserProfile(fbUser, details);
        return fbUser;

    } catch (error: any) {
        if (error?.code === 'auth/email-already-in-use') {
            throw new Error('This email address is already registered. Please login or use a different email.');
        }
        console.error("Registration Error:", error);
        throw error;
    }
  }


  const login = async (email: string, password: string): Promise<User> => {
    if (!auth || !firestore) throw new Error("Firebase not initialized");
    
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const { uid } = userCredential.user;

    const userDocRef = doc(firestore, 'users', uid);
    const userDoc = await getDoc(userDocRef);

    if (userDoc.exists()) {
        const userData = { id: userDoc.id, ...userDoc.data() } as User;
        return userData;
    } else {
        if (email === 'admin@gullybazaar.com') {
             const adminDetails = { 
                name: 'Admin', 
                email: email,
                phone: '',
                pincode: '',
                type: 'admin' as UserType 
            };
            await createUserProfile(userCredential.user, adminDetails);
            const newUserDoc = await getDoc(userDocRef);
            return { id: newUserDoc.id, ...newUserDoc.data() } as User;
        }
    }

    throw new Error('User data not found in Firestore.');
  };
  
  const setupRecaptcha = (): RecaptchaVerifier => {
    if (!auth) throw new Error("Firebase not initialized");
    const container = document.getElementById('recaptcha-container');
    if (!container) throw new Error("Recaptcha container not found");
    
    // Use an existing verifier if it's on the window object, otherwise create one.
    if (window.recaptchaVerifier) {
      // If a verifier exists, we may need to clear the previous attempt if it failed.
      // However, creating a new one each time is safer if the container is managed properly.
       window.recaptchaVerifier.clear();
    }
    
    const verifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
      'size': 'invisible',
      'callback': (response: any) => {
        console.log('reCAPTCHA verified');
      },
      'expired-callback': () => {
        console.log('reCAPTCHA expired, please try again.');
      }
    });
    return verifier;
  };

  const signInWithPhone = async (phoneNumber: string, appVerifier: RecaptchaVerifier): Promise<ConfirmationResult> => {
    if (!auth) throw new Error("Firebase not initialized");
    return signInWithPhoneNumber(auth, phoneNumber, appVerifier);
  };
  
  const verifyOtp = async (confirmationResult: ConfirmationResult, otp: string, role: UserType): Promise<User> => {
    const userCredential = await confirmationResult.confirm(otp);
    const fbUser = userCredential.user;
    return await findOrCreateUserForPhoneAuth(fbUser, role);
  };

  const logout = async () => {
    if (!auth) throw new Error("Firebase not initialized");
    await signOut(auth);
    setUser(null);
  };

  const addAddress = async (address: Address) => {
      if (user && firestore) {
          const updatedUser = { ...user, addresses: [...(user.addresses || []), address]};
          const userDocRef = doc(firestore, 'users', user.id);
          await updateDoc(userDocRef, { addresses: updatedUser.addresses });
          setUser(updatedUser);
      }
  }
  
  const updateAddress = async (indexToUpdate: number, updatedAddress: Address) => {
    if (user && user.addresses && firestore) {
      const updatedAddresses = user.addresses.map((addr, index) =>
        index === indexToUpdate ? updatedAddress : addr
      );
      const userDocRef = doc(firestore, 'users', user.id);
      await updateDoc(userDocRef, { addresses: updatedAddresses });
      setUser({ ...user, addresses: updatedAddresses });
    }
  };

  const removeAddress = async (indexToRemove: number) => {
    if (user && user.addresses && firestore) {
        const updatedAddresses = user.addresses.filter((_, index) => index !== indexToRemove);
        const userDocRef = doc(firestore, 'users', user.id);
        await updateDoc(userDocRef, { addresses: updatedAddresses });
        setUser({ ...user, addresses: updatedAddresses });
    }
  };

  const addOrder = async (order: Omit<Order, 'id'>) => {
    if (!user || !firestore) return;
    
    const ordersCollectionRef = collection(firestore, 'orders');
    
    // Use a non-blocking write for order creation and chain error handling
    addDoc(ordersCollectionRef, order)
      .then(newOrderRef => {
        // Non-blocking update for the order ID
        updateDoc(newOrderRef, { id: newOrderRef.id }).catch(error => {
          console.error("Error updating order with ID:", error);
          const permissionError = new FirestorePermissionError({
            path: newOrderRef.path,
            operation: 'update',
            requestResourceData: { id: newOrderRef.id },
          });
          errorEmitter.emit('permission-error', permissionError);
        });

        // After successfully initiating the order creation, update the user's cart
        const userDocRef = doc(firestore, 'users', user.id);
        updateDoc(userDocRef, { cart: [] })
          .then(() => {
            // Optimistically update local state
            setUser({ ...user, cart: [] });
          })
          .catch(error => {
            console.error("Error clearing user cart:", error);
            const permissionError = new FirestorePermissionError({
              path: userDocRef.path,
              operation: 'update',
              requestResourceData: { cart: [] },
            });
            errorEmitter.emit('permission-error', permissionError);
            // Decide if we need to revert something or just notify the user
            // For now, we'll just log and emit.
          });

      })
      .catch(error => {
        // This catches permission errors on the initial `addDoc`
        const permissionError = new FirestorePermissionError({
          path: ordersCollectionRef.path,
          operation: 'create',
          requestResourceData: order,
        });
        errorEmitter.emit('permission-error', permissionError);
        // We re-throw here to stop the rest of the process (e.g., toast notifications)
        throw permissionError;
      });
  };

  const updateOrderStatus = async (orderId: string, status: Order['status']) => {
    if (user && firestore) {
      const orderRef = doc(firestore, 'orders', orderId);
      await updateDoc(orderRef, { status: status, statusHistory: arrayUnion({ status, timestamp: new Date().toISOString() }) });
    }
  };
  
  const updateUser = async (details: Partial<User>) => {
    if (user && firestore) {
        const wasDukaanOrDelivery = user.type === 'dukaan' || user.type === 'delivery';
        const oldPincode = user.pincode;

        const updatedUser = { ...user, ...details };
        const userDocRef = doc(firestore, 'users', user.id);
        await updateDoc(userDocRef, details);
        setUser(updatedUser);

        if (wasDukaanOrDelivery && details.pincode && details.pincode !== oldPincode) {
            await updateServiceablePincodes(firestore, details.pincode);
        }
    }
  }


  return (
    <AuthContext.Provider value={{ user, firebaseUser: fbUser, auth, isLoading, login, register, logout, addAddress, updateAddress, removeAddress, addOrder, updateOrderStatus, updateUser, signInWithPhone, verifyOtp, setupRecaptcha }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
