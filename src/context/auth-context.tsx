
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => void;
  logout: () => void;
}

const sampleUser: User = {
  id: 'cus_001',
  name: 'Valued Customer',
  email: 'customer@example.com',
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

  const login = (email: string, password: string) => {
    // This is a mock login function.
    // In a real app, you would validate against a backend.
    if (email === 'customer@example.com' && password === 'password123') {
      setUser(sampleUser);
      try {
        localStorage.setItem('gullydukaan-customer', JSON.stringify(sampleUser));
      } catch (error) {
        console.error("Failed to save user to localStorage", error);
      }
    } else {
      throw new Error('Invalid email or password.');
    }
  };

  const logout = () => {
    setUser(null);
    try {
      localStorage.removeItem('gullydukaan-customer');
    } catch (error) {
        console.error("Failed to remove user from localStorage", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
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
