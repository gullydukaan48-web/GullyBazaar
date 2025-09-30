

'use client';

// This file is now primarily for type definitions or shared constants if needed.
// The source of truth for serviceable pincodes is now dynamic and fetched from Firestore via LocationProvider.

/**
 * Checks if a given pincode is in the list of serviceable pincodes.
 * @param pincode The pincode to check.
 * @param serviceablePincodes The dynamic list of pincodes fetched from the database.
 * @returns True if the pincode is serviceable, false otherwise.
 */
export function isPincodeServiceable(pincode: string, serviceablePincodes: readonly string[]): boolean {
    return serviceablePincodes.includes(pincode);
}
