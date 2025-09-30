

'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { Order, Address, User, CartItem } from '@/lib/types';
import { useFirebase } from '@/firebase/provider';
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut,
    onAuthStateChanged,
    type Auth,
    type User as FirebaseUser
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, serverTimestamp, addDoc, collection, getDocs, query, where, writeBatch } from 'firebase/firestore';
import { FirestorePermissionError } from '@/firebase/errors';
import { errorEmitter } from '@/firebase/error-emitter';

export type UserType = 'customer' | 'dukaan' | 'delivery' | 'admin';

// Re-export User type to be used in other components
export type { User };

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (details: Omit<User, 'id'>, password: string) => Promise<FirebaseUser | undefined>;
  logout: () => Promise<void>;
  addAddress: (address: Address) => Promise<void>;
  updateAddress: (index: number, address: Address) => Promise<void>;
  removeAddress: (index: number) => Promise<void>;
  addOrder: (order: Omit<Order, 'id'>) => Promise<void>;
  updateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>;
  updateUser: (details: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// This function should be triggered server-side (e.g., via a Cloud Function)
// for security and scalability in a production app. For this prototype,
// we'll call it from the client to simulate the backend logic.
// This is the AI logic that makes the service area dynamic.
async function updateServiceablePincodes(firestore: any) {
  if (!firestore) return;
  
  try {
    const dukaansQuery = query(collection(firestore, "users"), where("type", "==", "dukaan"));
    const querySnapshot = await getDocs(dukaansQuery);
    const pincodes = new Set<string>();
    querySnapshot.forEach((doc) => {
      const user = doc.data() as User;
      if (user.pincode) {
        pincodes.add(user.pincode);
      }
    });

    const configDocRef = doc(firestore, 'publicConfig', 'serviceablePincodes');
    // This overwrites the document with the fresh list of pincodes.
    // In a real app, security rules should restrict this write to a trusted server/admin role.
    await setDoc(configDocRef, { pincodes: Array.from(pincodes) });

    console.log('Successfully updated serviceable pincodes:', Array.from(pincodes));

  } catch (e) {
      console.error("Failed to update serviceable pincodes:", e);
      // In a real app with proper rules, this should only fail if the server function has an error.
      // We will allow it to fail silently on the client for this prototype if rules aren't set up.
      // The developer would need to ensure `publicConfig/serviceablePincodes` is writable by the user
      // for this simulation to work, which is not recommended for production.
  }
}


export function AuthProvider({ children }: { children: ReactNode }) {
  const { auth, firestore } = useFirebase();
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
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

  // This function will be responsible for creating the user profile document in Firestore
  const createUserProfile = async (fbUser: FirebaseUser, additionalDetails: Omit<User, 'id' | 'addresses' | 'orders' | 'cart'>) => {
    if (!firestore) return;
    const userDocRef = doc(firestore, 'users', fbUser.uid);
    const newUser: User = {
        id: fbUser.uid,
        ...additionalDetails,
        email: fbUser.email || additionalDetails.email, // Ensure email from auth is used
        addresses: [],
        orders: [],
        cart: [],
    };

    try {
        await setDoc(userDocRef, newUser);
        setUser(newUser); // Set the local user state
        
        // If a new Dukaan is created, trigger the pincode update.
        if (newUser.type === 'dukaan') {
            await updateServiceablePincodes(firestore);
        }

    } catch (serverError) {
        const permissionError = new FirestorePermissionError({
            path: userDocRef.path,
            operation: 'create',
            requestResourceData: newUser,
        });
        errorEmitter.emit('permission-error', permissionError);
        throw permissionError; // Re-throw to signal failure
    }
  }

  useEffect(() => {
    if (!auth || !firestore) return;

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
        setIsLoading(true);
        if (fbUser) {
            setFirebaseUser(fbUser);
            const userDocRef = doc(firestore, 'users', fbUser.uid);
            const userDoc = await getDoc(userDocRef);
            if (userDoc.exists()) {
                let userData = { id: userDoc.id, ...userDoc.data() } as User;
                
                // Merge local cart with firestore cart on login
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
                console.log("User authenticated but profile document not found. It might be in the process of being created.");
            }
        } else {
            setFirebaseUser(null);
            setUser(null);
        }
        setIsLoading(false);
    });

    return () => unsubscribe();
  }, [auth, firestore]);

  const register = async (details: Omit<User, 'id'>, password: string): Promise<FirebaseUser | undefined> => {
    if (!auth || !firestore) throw new Error("Firebase not initialized");
    
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, details.email, password);
        const fbUser = userCredential.user;

        // Create profile after successful auth creation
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
        // User data (and cart) will be loaded by the onAuthStateChanged effect
        return userData;
    }

    throw new Error('User data not found in Firestore.');
  };

  const logout = async () => {
    if (!auth) throw new Error("Firebase not initialized");
    await signOut(auth);
    setUser(null);
  };

  const addAddress = async (address: Address) => {
      if (user && firestore) {
          const updatedAddresses = [...(user.addresses || []), address];
          const userDocRef = doc(firestore, 'users', user.id);
          await updateDoc(userDocRef, { addresses: updatedAddresses });
          setUser({ ...user, addresses: updatedAddresses });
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
    if (user && firestore) {
        const ordersCollectionRef = collection(firestore, 'orders');
        const newOrderRef = await addDoc(ordersCollectionRef, order);
        await updateDoc(newOrderRef, { id: newOrderRef.id });

        // This is a client-side update which is not ideal.
        // In a real app, you would listen to a query of user's orders.
        // For now, we clear the cart and optimistically update the user object.
        const userDocRef = doc(firestore, 'users', user.id);
        await updateDoc(userDocRef, { cart: [] });
        setUser({ ...user, cart: [] });
    }
  }

  const updateOrderStatus = async (orderId: string, status: Order['status']) => {
    if (user && firestore) {
      const orderRef = doc(firestore, 'orders', orderId);
      await updateDoc(orderRef, { status: status });
      // The customer's order page should ideally be listening to the order doc directly.
      // The optimistic update below is a temporary solution.
      if (user.orders) {
          const updatedOrders = user.orders.map(order => 
            order.id === orderId ? { ...order, status: status } : order
          );
          setUser({ ...user, orders: updatedOrders });
      }
    }
  };
  
  const updateUser = async (details: Partial<User>) => {
    if (user && firestore) {
        const wasDukaan = user.type === 'dukaan';
        const oldPincode = user.pincode;

        const updatedUser = { ...user, ...details };
        const userDocRef = doc(firestore, 'users', user.id);
        await updateDoc(userDocRef, details);
        setUser(updatedUser);

        // If the user is a dukaan and their pincode changed, trigger the public list update
        if (wasDukaan && details.pincode && details.pincode !== oldPincode) {
            await updateServiceablePincodes(firestore);
        }
    }
  }


  return (
    <AuthContext.Provider value={{ user, firebaseUser, isLoading, login, register, logout, addAddress, updateAddress, removeAddress, addOrder, updateOrderStatus, updateUser }}>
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

