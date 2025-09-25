
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { CustomerOrder, Address, User } from '@/lib/types';
import { useFirebase } from '@/firebase/provider';
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    signOut,
    onAuthStateChanged,
    type Auth,
    type User as FirebaseUser
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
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
  addOrder: (order: CustomerOrder) => Promise<void>;
  updateOrderStatus: (orderId: string, status: CustomerOrder['status']) => Promise<void>;
  updateUser: (details: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);


export function AuthProvider({ children }: { children: ReactNode }) {
  const { auth, firestore } = useFirebase();
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // This function will be responsible for creating the user profile document in Firestore
  const createUserProfile = async (fbUser: FirebaseUser, additionalDetails: Omit<User, 'id' | 'addresses' | 'orders'>) => {
    if (!firestore) return;
    const userDocRef = doc(firestore, 'users', fbUser.uid);
    const newUser: User = {
        id: fbUser.uid,
        ...additionalDetails,
        email: fbUser.email || additionalDetails.email, // Ensure email from auth is used
        addresses: [],
        orders: [],
    };

    try {
        await setDoc(userDocRef, newUser);
        setUser(newUser); // Set the local user state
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
                setUser({ id: userDoc.id, ...userDoc.data() } as User);
            } else {
                // User is authenticated, but no profile exists.
                // This can happen briefly after registration.
                // We will let the register function handle profile creation.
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

    } catch (error) {
        // This will catch errors from createUserWithEmailAndPassword (e.g., email-already-in-use)
        // or the re-thrown FirestorePermissionError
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
        setUser(userData);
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

  const addOrder = async (order: CustomerOrder) => {
    if (user && firestore) {
        const updatedOrders = [order, ...(user.orders || [])];
        const userDocRef = doc(firestore, 'users', user.id);
        await updateDoc(userDocRef, { orders: updatedOrders });
        setUser({ ...user, orders: updatedOrders });
    }
  }

  const updateOrderStatus = async (orderId: string, status: CustomerOrder['status']) => {
    if (user && user.orders && firestore) {
      const updatedOrders = user.orders.map(order => 
        order.id === orderId ? { ...order, status: status } : order
      );
      const userDocRef = doc(firestore, 'users', user.id);
      await updateDoc(userDocRef, { orders: updatedOrders });
      setUser({ ...user, orders: updatedOrders });
    }
  };
  
  const updateUser = async (details: Partial<User>) => {
    if (user && firestore) {
        const updatedUser = { ...user, ...details };
        const userDocRef = doc(firestore, 'users', user.id);
        await updateDoc(userDocRef, details);
        setUser(updatedUser);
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
