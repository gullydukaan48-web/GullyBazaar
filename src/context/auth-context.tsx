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

// Helper to manage a user in localStorage
const manageUserInStorage = (user: User | null) => {
    if (user) {
        try {
            const userToSave = { ...user };
            localStorage.setItem(`gullydukaan-user-${user.type}`, JSON.stringify(userToSave));
            localStorage.setItem('gullydukaan-active-user', JSON.stringify({ id: user.id, type: user.type }));
        } catch (error) {
            console.error("Failed to save user to localStorage", error);
        }
    } else {
        try {
            const activeUserStr = localStorage.getItem('gullydukaan-active-user');
            if (activeUserStr) {
                const activeUser = JSON.parse(activeUserStr);
                localStorage.removeItem(`gullydukaan-user-${activeUser.type}`);
            }
            localStorage.removeItem('gullydukaan-active-user');
        } catch (error) {
            console.error("Failed to remove user from localStorage", error);
        }
    }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    try {
      const activeUserStr = localStorage.getItem('gullydukaan-active-user');
      if (activeUserStr) {
        const activeUser = JSON.parse(activeUserStr);
        const storedUserStr = localStorage.getItem(`gullydukaan-user-${activeUser.type}`);
        if (storedUserStr) {
          const storedUser = JSON.parse(storedUserStr);
          if (storedUser.id === activeUser.id) {
            setUser(storedUser);
          }
        }
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem('gullydukaan-active-user');
    }
  }, []);

  const setActiveUser = (activeUser: User | null) => {
      setUser(activeUser);
      manageUserInStorage(activeUser);
  }

  const register = (details: Omit<User, 'id' | 'addresses' | 'orders'>): User => {
    const existingUserStr = localStorage.getItem(`gullydukaan-user-${details.type}`);
    if (existingUserStr) {
        try {
            const existingUser = JSON.parse(existingUserStr);
            if (existingUser.email.toLowerCase() === details.email.toLowerCase()) {
                throw new Error(`${details.type} with this email already exists.`);
            }
        } catch(e) {
            // Ignore parsing errors and allow overwriting
        }
    }

    const newUser: User = {
        id: `${details.type}_${Date.now()}`,
        ...details,
        addresses: [],
        orders: [],
    };

    setActiveUser(newUser);
    return newUser;
  }

  const login = (email: string, password: string, type: UserType): User => {
    // This is a mock authentication system. In a real app, you'd call an API.
    // For now, we'll check localStorage for a matching user.
    const storedUserStr = localStorage.getItem(`gullydukaan-user-${type}`);
    if (!storedUserStr) {
        throw new Error('No user of this type found. Please register first.');
    }

    let foundUser: User | null = null;
    try {
        const storedUser = JSON.parse(storedUserStr);
        // In this mock, we only check email. A real app would check a hashed password.
        if (storedUser.email.toLowerCase() === email.toLowerCase()) {
            foundUser = storedUser;
        }
    } catch (error) {
        throw new Error('Could not verify user details. Stored data might be corrupt.');
    }
    
    if (foundUser) {
        setActiveUser(foundUser);
        return foundUser;
    }

    throw new Error('Invalid credentials.');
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
