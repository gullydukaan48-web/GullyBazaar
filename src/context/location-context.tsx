

'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { useFirebase } from '@/firebase/provider';
import { doc, getDoc } from 'firebase/firestore';

interface LocationContextType {
  pincode: string | null;
  setPincode: (pincode: string | null) => void;
  isServiceable: (pincode: string) => boolean;
  serviceablePincodes: string[];
  isPincodeLoading: boolean;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [pincode, setPincodeState] = useState<string | null>(null);
  const [serviceablePincodes, setServiceablePincodes] = useState<string[]>([]);
  const [isPincodeLoading, setIsPincodeLoading] = useState(true);
  const { firestore } = useFirebase();

  // Fetch serviceable pincodes from a public document
  useEffect(() => {
    if (!firestore) return;

    const fetchServiceablePincodes = async () => {
      setIsPincodeLoading(true);
      try {
        const configDocRef = doc(firestore, 'publicConfig', 'serviceablePincodes');
        const docSnap = await getDoc(configDocRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          // Assuming the document has a field 'pincodes' which is an array of strings
          setServiceablePincodes(data.pincodes || []);
        } else {
          console.warn("Serviceable pincodes document not found. No areas will be serviceable.");
          setServiceablePincodes([]);
        }
      } catch (error) {
        console.error("Failed to fetch serviceable pincodes:", error);
      } finally {
        setIsPincodeLoading(false);
      }
    };

    fetchServiceablePincodes();
  }, [firestore]);
  
  // Load saved pincode from local storage
  useEffect(() => {
    // Only set from local storage if service areas are loaded and the pincode is valid
    if (!isPincodeLoading && serviceablePincodes.length > 0) {
      try {
        const savedPincode = localStorage.getItem('gullybazaar-pincode');
        if (savedPincode && serviceablePincodes.includes(savedPincode)) {
          setPincodeState(savedPincode);
        }
      } catch (error) {
        console.error("Failed to parse pincode from localStorage", error);
      }
    }
  }, [isPincodeLoading, serviceablePincodes]);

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
