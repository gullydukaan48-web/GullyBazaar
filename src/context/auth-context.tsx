
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { CustomerOrder, Address, Settings } from '@/lib/types';

interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  addresses?: Address[];
  orders?: CustomerOrder[];
  type: 'customer' | 'dukaan';
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, type?: 'customer' | 'dukaan', details?: { name: string }) => void;
  loginWithOtp: (phone: string, otp: string) => void;
  logout: () => void;
  addAddress: (address: Address) => void;
  updateAddress: (index: number, address: Address) => void;
  removeAddress: (index: number) => void;
  addOrder: (order: CustomerOrder) => void;
  updateOrderStatus: (orderId: string, status: CustomerOrder['status']) => void;
  updateUser: (details: Partial<User>) => void;
}

const sampleUser: User = {
  id: 'cus_001',
  name: 'Valued Customer',
  email: 'customer@example.com',
  addresses: [],
  orders: [],
  type: 'customer',
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('gullydukaan-user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem('gullydukaan-user');
    }
  }, []);
  
  const updateUserInStorage = (updatedUser: User | null) => {
    setUser(updatedUser);
    if (updatedUser) {
        try {
            const userToSave = {
              ...updatedUser,
              orders: updatedUser.orders || [],
              addresses: updatedUser.addresses || [],
            };
            localStorage.setItem('gullydukaan-user', JSON.stringify(userToSave));
        } catch (error) {
            console.error("Failed to save user to localStorage", error);
        }
    } else {
        try {
            localStorage.removeItem('gullydukaan-user');
        } catch (error) {
            console.error("Failed to remove user from localStorage", error);
        }
    }
  };


  const login = (email: string, password: string, type: 'customer' | 'dukaan' = 'customer', details?: { name: string }) => {
    // This is a mock login function.

    if (type === 'dukaan') {
        const storedSettingsJSON = localStorage.getItem('app-settings');
        
        // This flow is for registration, where settings are created first, then a login call is made.
        if (details?.name && storedSettingsJSON) {
            try {
                const dukaanSettings: Settings = JSON.parse(storedSettingsJSON);
                if (dukaanSettings.ownerEmail === email) {
                    const dukaanUser: User = {
                        id: `duk_${dukaanSettings.ownerEmail}`,
                        name: dukaanSettings.ownerName,
                        email: dukaanSettings.ownerEmail,
                        type: 'dukaan',
                        addresses: [], 
                        orders: [],
                    };
                    updateUserInStorage(dukaanUser);
                    return;
                }
            } catch (e) {
                 console.error("Error during registration-login flow", e);
            }
        }
        
        // This is the standard Dukaan login flow for any device/browser.
        if (storedSettingsJSON) {
            try {
                const dukaanSettings: Settings = JSON.parse(storedSettingsJSON);
                if (dukaanSettings.ownerEmail === email) {
                    // Password check would happen here in a real app.
                    // If credentials are valid, create or update the user session.
                    const dukaanUser: User = {
                        id: `duk_${dukaanSettings.ownerEmail}`,
                        name: dukaanSettings.ownerName,
                        email: dukaanSettings.ownerEmail,
                        type: 'dukaan',
                        addresses: [],
                        orders: [],
                    };
                    updateUserInStorage(dukaanUser);
                    return; // Successful login
                }
            } catch(e) {
                console.error("Error parsing settings from storage during login", e);
            }
        }
        
        // If no settings match, it's an invalid login attempt.
        throw new Error('Invalid Dukaan credentials.');

    }

    // Customer login
    if (email === 'customer@example.com' && password === 'password123') {
      const storedUser = localStorage.getItem('gullydukaan-user');
      // Check if the stored user is a customer before logging in
      if (storedUser) {
          try {
              const parsedUser = JSON.parse(storedUser);
              if (parsedUser.type === 'customer' || !parsedUser.type) {
                 updateUserInStorage(parsedUser);
                 return;
              }
          } catch(e) {
             console.error("Error parsing stored user", e);
          }
      }
      // If no suitable user in storage, use sample customer
      updateUserInStorage(sampleUser);
    } else {
      throw new Error('Invalid email or password.');
    }
  };

  const loginWithOtp = (phone: string, otp: string) => {
    if (otp.length === 6) {
      const storedUser = localStorage.getItem('gullydukaan-user');
      let userToLogin: User | null = storedUser ? JSON.parse(storedUser) : null;

      if (userToLogin && userToLogin.phone === phone && userToLogin.type === 'customer') {
        updateUserInStorage(userToLogin);
      } else {
        const newUser: User = {
          id: `cus_${Date.now()}`,
          name: `User ${phone.slice(-4)}`,
          email: '',
          phone: phone,
          addresses: [],
          orders: [],
          type: 'customer'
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
  
  const updateUser = (details: Partial<User>) => {
    if (user) {
        const updatedUser = { ...user, ...details };
        updateUserInStorage(updatedUser);
    }
  }


  return (
    <AuthContext.Provider value={{ user, login, loginWithOtp, logout, addAddress, updateAddress, removeAddress, addOrder, updateOrderStatus, updateUser }}>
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
