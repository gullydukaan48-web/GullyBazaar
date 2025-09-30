
export const serviceablePincodes: string[] = [
    // Hyderabad Pincodes
    "500001", // Nampally, Abids
    "500016", // Secunderabad
    "500032", // Gachibowli, Hitec City
    "500033", // Jubilee Hills
    "500034", // Banjara Hills
    "500081", // Madhapur
    "500084", // Kondapur
];

export function isPincodeServiceable(pincode: string): boolean {
    return serviceablePincodes.includes(pincode);
}
