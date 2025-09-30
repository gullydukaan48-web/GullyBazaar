

'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { useFirebase } from '@/firebase/provider';
import { doc, onSnapshot } from 'firebase/firestore';

interface LocationContextType {
  pincode: string | null;
  setPincode: (pincode: string | null) => void;
  isServiceable: (pincode: string) => boolean;
  serviceablePincodes: readonly string[];
  isPincodeLoading: boolean;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [pincode, setPincodeState] = useState<string | null>(null);
  const [serviceablePincodes, setServiceablePincodes] = useState<readonly string[]>([]);
  const [isPincodeLoading, setIsPincodeLoading] = useState(true);
  const { firestore } = useFirebase();

  // Fetch serviceable pincodes from a public document in real-time
  useEffect(() => {
    if (!firestore) {
      // If firestore is not available yet, we can't load pincodes.
      // We'll rely on the effect re-running when it becomes available.
      return;
    }

    setIsPincodeLoading(true);
    
    const configDocRef = doc(firestore, 'publicConfig', 'serviceablePincodes');

    const unsubscribe = onSnapshot(configDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        const pincodes = data.pincodes || [];
        setServiceablePincodes(pincodes);
        
        // After fetching, check if the current pincode from localStorage is still valid
        const savedPincode = localStorage.getItem('gullybazaar-pincode');
        if (savedPincode && !pincodes.includes(savedPincode)) {
          // The previously saved pincode is no longer serviceable, so clear it.
          setPincode(null);
        } else if (savedPincode) {
           setPincodeState(savedPincode);
        }

      } else {
        console.warn("Serviceable pincodes document not found. No areas will be serviceable.");
        setServiceablePincodes([]);
      }
       setIsPincodeLoading(false);
    }, (error) => {
       console.error("Failed to fetch serviceable pincodes:", error);
       setIsPincodeLoading(false);
    });

    return () => unsubscribe(); // Cleanup the real-time listener on unmount
  }, [firestore]);
  
  // Load initial pincode from local storage, but don't rely on it being valid until checked
  useEffect(() => {
    try {
      const savedPincode = localStorage.getItem('gullybazaar-pincode');
      if (savedPincode) {
        // We set the state here, but the effect above will validate it against the fetched list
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
  }, [serviceablePincodes]);

  const contextValue = {
    pincode,
    setPincode,
    isServiceable,
    serviceablePincodes,
    isPincodeLoading,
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
