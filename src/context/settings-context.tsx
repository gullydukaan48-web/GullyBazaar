
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export interface Settings {
  storeName: string;
  storeTagline: string;
  storeDescription: string;
  storeAddress: string;
  instagramUrl: string;
  facebookUrl: string;
  twitterUrl: string;
  websiteUrl: string;
  routeWebsiteOrders: boolean;
  acceptOrders: boolean;
  codPayments: boolean;
  deliveryRadius: number | '';
  deliveryFee: number | '';
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  avatar: string | null;
}

interface SettingsContextType {
  settings: Settings;
  setSettings: (settings: Settings) => void;
}

const defaultAvatar = PlaceHolderImages.find((img) => img.id === '6');

const initialSettings: Settings = {
  storeName: "Ria Boutique",
  storeTagline: "Exquisite ethnic wear for every occasion",
  storeDescription: "Ria Boutique offers a curated collection of high-quality sarees, lehengas, and kurtas. We believe in celebrating Indian craftsmanship and bringing you the latest trends in ethnic fashion.",
  storeAddress: "123, Fashion Street, Commercial Road, Bangalore, Karnataka 560001, India",
  instagramUrl: "https://instagram.com/riaboutique",
  facebookUrl: "https://facebook.com/riaboutique",
  twitterUrl: "https://x.com/riaboutique",
  websiteUrl: "https://riaboutique.com",
  routeWebsiteOrders: false,
  acceptOrders: true,
  codPayments: true,
  deliveryRadius: 10,
  deliveryFee: 50,
  ownerName: "Ria Sharma",
  ownerEmail: "ria.sharma@example.com",
  ownerPhone: "+91 98765 43210",
  avatar: defaultAvatar?.imageUrl || null,
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettingsState] = useState<Settings>(initialSettings);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const savedSettings = localStorage.getItem('app-settings');
        if (savedSettings) {
          setSettingsState(JSON.parse(savedSettings));
        }
      } catch (error) {
        console.error("Failed to parse settings from localStorage", error);
      }
    }
    setIsLoaded(true);
  }, []);

  const setSettings = (newSettings: Settings) => {
    setSettingsState(newSettings);
    if (typeof window !== 'undefined') {
        localStorage.setItem('app-settings', JSON.stringify(newSettings));
    }
  };

  const contextValue = {
    settings,
    setSettings,
  }

  // To prevent hydration mismatch, we don't render children until settings are loaded on the client
  if (!isLoaded) {
    return null; 
  }

  return (
    <SettingsContext.Provider value={contextValue}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
