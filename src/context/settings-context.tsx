
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export interface Settings {
  storeName: string;
  storeTagline: string;
  storeDescription: string;
  storeAddress: string;
  pincode: string;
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

const initialSettings: Settings = {
  storeName: "",
  storeTagline: "",
  storeDescription: "",
  storeAddress: "",
  pincode: "",
  instagramUrl: "",
  facebookUrl: "",
  twitterUrl: "",
  websiteUrl: "",
  routeWebsiteOrders: false,
  acceptOrders: true,
  codPayments: true,
  deliveryRadius: 10,
  deliveryFee: 50,
  ownerName: "",
  ownerEmail: "",
  ownerPhone: "",
  avatar: null,
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettingsState] = useState<Settings>(initialSettings);
  
  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem('app-settings');
      if (savedSettings) {
        setSettingsState(JSON.parse(savedSettings));
      }
    } catch (error) {
      console.error("Failed to parse settings from localStorage", error);
    }
  }, []);

  const setSettings = (newSettings: Settings) => {
    setSettingsState(newSettings);
    try {
        localStorage.setItem('app-settings', JSON.stringify(newSettings));
    } catch (error) {
        console.error("Failed to save settings to localStorage", error);
    }
  };

  const contextValue = {
    settings,
    setSettings,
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
