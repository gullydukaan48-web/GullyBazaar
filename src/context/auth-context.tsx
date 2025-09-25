
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { CustomerOrder, Address, User } from '@/lib/types';

export type UserType = 'customer' | 'dukaan' | 'delivery' | 'admin';

// Re-export User type to be used in other components
export type { User };

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, type: UserType) => User;
  register: (details: Omit<User, 'id' | 'addresses' | 'orders'>) => User;
  logout: () => void;
  addAddress: (address: Address) => void;
  updateAddress: (index: number, address: Address) => void;
  removeAddress: (index: number) => void;
  addOrder: (order: CustomerOrder) => void;
  updateOrderStatus: (orderId: string, status: CustomerOrder['status']) => void;
  updateUser: (details: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USERS_STORAGE_KEY = 'gullydukaan-users';
const ACTIVE_USER_ID_KEY = 'gullydukaan-active-user-id';

// Helper to save all users to localStorage
const saveAllUsers = (users: User[]) => {
    if (typeof window === 'undefined') return;
    try {
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    } catch (error) {
        console.error("Failed to save users to localStorage", error);
    }
}

// Helper to get all users from localStorage.
// This is now corrected to only initialize defaults once.
const getAllUsers = (): User[] => {
    if (typeof window === 'undefined') return [];
    try {
        const usersStr = localStorage.getItem(USERS_STORAGE_KEY);
        if (usersStr) {
            return JSON.parse(usersStr);
        } else {
            // Only runs if no user database exists AT ALL.
            const defaultUsers: User[] = [
                { id: 'admin_0', name: 'Admin', email: 'admin@gullydukaan.com', type: 'admin' },
            ];
            saveAllUsers(defaultUsers); // Save the initial default list.
            return defaultUsers;
        }
    } catch (error) {
        console.error("Failed to parse users from localStorage", error);
        return [];
    }
}

// Helper to update a single user in the list
const updateUserInStorage = (updatedUser: User) => {
    const users = getAllUsers();
    const userIndex = users.findIndex(u => u.id === updatedUser.id);
    if (userIndex > -1) {
        users[userIndex] = updatedUser;
    } else {
        users.push(updatedUser);
    }
    saveAllUsers(users);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // On initial load, find the active user from storage
    if (typeof window !== 'undefined') {
      try {
        const activeUserId = localStorage.getItem(ACTIVE_USER_ID_KEY);
        if (activeUserId) {
          const users = getAllUsers();
          const activeUser = users.find(u => u.id === activeUserId);
          if (activeUser) {
            setUser(activeUser);
          } else {
            // Clean up if active user ID is invalid
            localStorage.removeItem(ACTIVE_USER_ID_KEY);
          }
        }
      } catch (error) {
        console.error("Failed to load active user from localStorage", error);
      }
    }
  }, []);

  const setActiveUser = (activeUser: User | null) => {
      setUser(activeUser);
      if (typeof window !== 'undefined') {
        if (activeUser) {
            // Update the user's data in the main list
            updateUserInStorage(activeUser);
            // Set the active user ID
            localStorage.setItem(ACTIVE_USER_ID_KEY, activeUser.id);
        } else {
            // Clear the active user ID on logout
            localStorage.removeItem(ACTIVE_USER_ID_KEY);
        }
      }
  }

  const register = (details: Omit<User, 'id' | 'addresses' | 'orders'>): User => {
    const allUsers = getAllUsers();
    const existingUser = allUsers.find(
        u => u.email.toLowerCase() === details.email.toLowerCase()
    );

    if (existingUser) {
        throw new Error(`A user with this email already exists.`);
    }

    const newUser: User = {
        id: `${details.type}_${Date.now()}`,
        ...details,
        addresses: [],
        orders: [],
    };

    const updatedUsers = [...allUsers, newUser];
    saveAllUsers(updatedUsers);
    
    setActiveUser(newUser);
    return newUser;
  }

  const login = (email: string, password: string, type: UserType): User => {
    // This is a mock authentication system. In a real app, you'd call an API.
    const allUsers = getAllUsers();
    
    const foundUser = allUsers.find(
        u => u.email.toLowerCase() === email.toLowerCase() && u.type === type
    );
    
    if (foundUser) {
        // In a real app, you would validate the password here.
        setActiveUser(foundUser);
        return foundUser;
    }

    throw new Error('No user of this type found. Please register first.');
  };


  const logout = () => {
    setActiveUser(null);
  };

  const addAddress = (address: Address) => {
      if (user) {
          const updatedUser = {
              ...user,
              addresses: [...(user.addresses || []), address]
          };
          setActiveUser(updatedUser);
      }
  }
  
  const updateAddress = (indexToUpdate: number, updatedAddress: Address) => {
    if (user && user.addresses) {
      const updatedAddresses = user.addresses.map((addr, index) =>
        index === indexToUpdate ? updatedAddress : addr
      );
      const updatedUser = { ...user, addresses: updatedAddresses };
      setActiveUser(updatedUser);
    }
  };


  const removeAddress = (indexToRemove: number) => {
    if (user && user.addresses) {
        const updatedUser = {
            ...user,
            addresses: user.addresses.filter((_, index) => index !== indexToRemove)
        };
        setActiveUser(updatedUser);
    }
  };

  const addOrder = (order: CustomerOrder) => {
    if (user) {
        const updatedUser = {
            ...user,
            orders: [order, ...(user.orders || [])]
        };
        setActiveUser(updatedUser);
    }
  }

  const updateOrderStatus = (orderId: string, status: CustomerOrder['status']) => {
    if (user && user.orders) {
      const updatedOrders = user.orders.map(order => 
        order.id === orderId ? { ...order, status: status } : order
      );
      const updatedUser = { ...user, orders: updatedOrders };
      setActiveUser(updatedUser);
    }
  };
  
  const updateUser = (details: Partial<User>) => {
    if (user) {
        const updatedUser = { ...user, ...details };
        setActiveUser(updatedUser);
    }
  }


  return (
    <AuthContext.Provider value={{ user, login, register, logout, addAddress, updateAddress, removeAddress, addOrder, updateOrderStatus, updateUser }}>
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
