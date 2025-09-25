
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { CustomerOrder, Address, User } from '@/lib/types';
import type { Settings } from '@/context/settings-context';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string, type?: 'customer' | 'dukaan') => void;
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


  const login = (email: string, password: string, type: 'customer' | 'dukaan' = 'customer') => {
    // Dukaan Login Flow
    if (type === 'dukaan') {
        const settingsStr = localStorage.getItem('app-settings');
        if (!settingsStr) {
            throw new Error('No Dukaan registered on this device. Please register first.');
        }

        try {
            const settings = JSON.parse(settingsStr) as Settings;
            
            // Validate credentials against the saved settings
            if (settings.ownerEmail.toLowerCase() === email.toLowerCase()) {
                // Credentials are correct. Create the user object for the session.
                const dukaanUser: User = {
                    id: `duk_${settings.ownerEmail}`,
                    name: settings.ownerName,
                    email: settings.ownerEmail,
                    type: 'dukaan',
                    addresses: [], // Dukaan users don't have shipping addresses
                    orders: [], // Dukaan users don't place orders
                };
                
                // Set the user session, which works across devices.
                updateUserInStorage(dukaanUser);
                return; // Exit function on success
            }
        } catch (error) {
            console.error("Failed to parse settings for Dukaan login", error);
            throw new Error('An error occurred during login. Please try again.');
        }

        // If the function reaches this point, it means the email did not match.
        throw new Error('Invalid Dukaan credentials.');
    }

    // Customer Login Flow
    if (email === 'customer@example.com' && password === 'password123') {
      const storedUser = localStorage.getItem('gullydukaan-user');
      if (storedUser) {
          try {
              const parsedUser = JSON.parse(storedUser);
              // Ensure we don't accidentally log in a dukaan user as a customer
              if (parsedUser.type === 'customer' || !parsedUser.type) {
                 updateUserInStorage(parsedUser);
                 return;
              }
          } catch(e) {
             console.error("Error parsing stored user", e);
          }
      }
      // If no valid stored user, use the sample
      updateUserInStorage(sampleUser);
    } else {
      throw new Error('Invalid email or password.');
    }
  };

  const loginWithOtp = (phone: string, otp: string) => {
    if (otp.length === 6) {
      const storedUser = localStorage.getItem('gullydukaan-user');
      let userToLogin: User | null = null;
      if (storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser) as User;
          if(parsedUser.phone === phone) {
            userToLogin = parsedUser;
          }
        } catch (e) {
          console.error("Error parsing stored user", e);
        }
      }

      if (userToLogin) {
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
