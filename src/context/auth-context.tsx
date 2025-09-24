
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { CustomerOrder, Address } from '@/lib/types';

interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  addresses?: Address[];
  orders?: CustomerOrder[];
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => void;
  loginWithOtp: (phone: string, otp: string) => void;
  logout: () => void;
  addAddress: (address: Address) => void;
  updateAddress: (index: number, address: Address) => void;
  removeAddress: (index: number) => void;
  addOrder: (order: CustomerOrder) => void;
  updateOrderStatus: (orderId: string, status: CustomerOrder['status']) => void;
}

const sampleUser: User = {
  id: 'cus_001',
  name: 'Valued Customer',
  email: 'customer@example.com',
  addresses: [],
  orders: [],
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Check if user is logged in from localStorage
    try {
      const storedUser = localStorage.getItem('gullydukaan-customer');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem('gullydukaan-customer');
    }
  }, []);
  
  const updateUserInStorage = (updatedUser: User | null) => {
    setUser(updatedUser);
    if (updatedUser) {
        try {
            // Ensure orders and addresses are arrays
            const userToSave = {
              ...updatedUser,
              orders: updatedUser.orders || [],
              addresses: updatedUser.addresses || [],
            };
            localStorage.setItem('gullydukaan-customer', JSON.stringify(userToSave));
        } catch (error) {
            console.error("Failed to save user to localStorage", error);
        }
    } else {
        try {
            localStorage.removeItem('gullydukaan-customer');
        } catch (error) {
            console.error("Failed to remove user from localStorage", error);
        }
    }
  };


  const login = (email: string, password: string) => {
    // This is a mock login function.
    // In a real app, you would validate against a backend.
    if (email === 'customer@example.com' && password === 'password123') {
      const storedUser = localStorage.getItem('gullydukaan-customer');
      if (storedUser) {
          updateUserInStorage(JSON.parse(storedUser));
      } else {
          updateUserInStorage(sampleUser);
      }
    } else {
      throw new Error('Invalid email or password.');
    }
  };

  const loginWithOtp = (phone: string, otp: string) => {
    // This is a mock OTP login function.
    // In a real app, you would verify the OTP against a backend.
    // For now, we accept any 6-digit OTP.
    if (otp.length === 6) {
      // Check if a user with this phone number exists, otherwise create one.
      const storedUser = localStorage.getItem('gullydukaan-customer');
      let userToLogin = storedUser ? JSON.parse(storedUser) : null;

      if (userToLogin && userToLogin.phone === phone) {
        updateUserInStorage(userToLogin);
      } else {
        // Create a new user if not found (or update existing one with phone)
        const newUser: User = {
          id: `cus_${Date.now()}`,
          name: `User ${phone.slice(-4)}`,
          email: '', // Email can be collected later
          phone: phone,
          addresses: [],
          orders: [],
        };
        updateUserInStorage(newUser);
      }
    } else {
      throw new Error('Invalid OTP.');
    }
  };

  const logout = () => {
    updateUserInStorage(null);
  };

  const addAddress = (address: Address) => {
      if (user) {
          const updatedUser = {
              ...user,
              addresses: [...(user.addresses || []), address]
          };
          updateUserInStorage(updatedUser);
      }
  }
  
  const updateAddress = (indexToUpdate: number, updatedAddress: Address) => {
    if (user && user.addresses) {
      const updatedAddresses = user.addresses.map((addr, index) =>
        index === indexToUpdate ? updatedAddress : addr
      );
      const updatedUser = { ...user, addresses: updatedAddresses };
      updateUserInStorage(updatedUser);
    }
  };


  const removeAddress = (indexToRemove: number) => {
    if (user && user.addresses) {
        const updatedUser = {
            ...user,
            addresses: user.addresses.filter((_, index) => index !== indexToRemove)
        };
        updateUserInStorage(updatedUser);
    }
  };

  const addOrder = (order: CustomerOrder) => {
    if (user) {
        const updatedUser = {
            ...user,
            orders: [order, ...(user.orders || [])]
        };
        updateUserInStorage(updatedUser);
    }
  }

  const updateOrderStatus = (orderId: string, status: CustomerOrder['status']) => {
    if (user && user.orders) {
      const updatedOrders = user.orders.map(order => 
        order.id === orderId ? { ...order, status: status } : order
      );
      const updatedUser = { ...user, orders: updatedOrders };
      updateUserInStorage(updatedUser);
    }
  };


  return (
    <AuthContext.Provider value={{ user, login, loginWithOtp, logout, addAddress, updateAddress, removeAddress, addOrder, updateOrderStatus }}>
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
