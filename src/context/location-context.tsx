
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { serviceablePincodes } from '@/lib/pincodes';

interface LocationContextType {
  pincode: string | null;
  setPincode: (pincode: string | null) => void;
  isServiceable: (pincode: string) => boolean;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [pincode, setPincodeState] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedPincode = localStorage.getItem('gullybazaar-pincode');
      if (savedPincode && serviceablePincodes.includes(savedPincode)) {
        setPincodeState(savedPincode);
      }
    } catch (error) {
      console.error("Failed to parse pincode from localStorage", error);
    }
  }, []);

  const setPincode = (newPincode: string | null) => {
    setPincodeState(newPincode);
    try {
      if (newPincode) {
        localStorage.setItem('gullybazaar-pincode', newPincode);
      } else {
        localStorage.removeItem('gullybazaar-pincode');
      }
    } catch (error) {
      console.error("Failed to save pincode to localStorage", error);
    }
  };

  const isServiceable = useCallback((pincodeToCheck: string): boolean => {
    return serviceablePincodes.includes(pincodeToCheck);
  }, []);

  const contextValue = {
    pincode,
    setPincode,
    isServiceable,
  };

  return (
    <LocationContext.Provider value={contextValue}>
      {children}
    </LocationContext.Provider>
  );
}

export function useLocation() {
  const context = useContext(LocationContext);
  if (context === undefined) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
}
