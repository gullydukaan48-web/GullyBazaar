

'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { CartItem, Product, Variant } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from './auth-context';
import { doc, updateDoc } from 'firebase/firestore';
import { useFirebase } from '@/firebase';

interface CartContextType {
  cart: CartItem[];
  addVariantToCart: (product: Product, variant: Variant, quantity: number) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  isCartLoading: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartLoading, setIsCartLoading] = useState(true);
  const { user, isLoading: isAuthLoading } = useAuth();
  const { firestore } = useFirebase();
  const { toast } = useToast();
  
  // Effect to load cart from user data or local storage
  useEffect(() => {
    if (isAuthLoading) {
        setIsCartLoading(true);
        return;
    }
    
    if (user) {
        // User is logged in, load cart from Firestore
        setCart(user.cart || []);
        setIsCartLoading(false);
         // Clear local storage cart if user is logged in
        localStorage.removeItem('gullybazaar-cart-anonymous');
    } else {
        // User is not logged in, load cart from local storage
        try {
            const savedCart = localStorage.getItem('gullybazaar-cart-anonymous');
            setCart(savedCart ? JSON.parse(savedCart) : []);
        } catch (error) {
            console.error("Failed to parse anonymous cart from localStorage", error);
            setCart([]);
        }
        setIsCartLoading(false);
    }
  }, [user, isAuthLoading]);
  
  // Function to persist cart changes
  const updatePersistentCart = async (newCart: CartItem[]) => {
      if (user && firestore) {
          // Logged in: update Firestore
          const userDocRef = doc(firestore, 'users', user.id);
          try {
            await updateDoc(userDocRef, { cart: newCart });
          } catch(e) {
            console.error("Failed to update cart in Firestore", e);
            toast({
                title: "Sync Error",
                description: "Could not save cart to your account.",
                variant: "destructive"
            });
          }
      } else {
          // Not logged in: update local storage
          try {
            localStorage.setItem('gullybazaar-cart-anonymous', JSON.stringify(newCart));
          } catch (error) {
             console.error("Failed to save anonymous cart to localStorage", error);
          }
      }
  };


  const addVariantToCart = (product: Product, variant: Variant, quantity: number) => {
    setCart(prevCart => {
      // Check if cart contains items from another dukaan
      if (prevCart.length > 0 && prevCart[0].dukaanId !== product.dukaanId) {
          toast({
              title: "Cannot Mix Items",
              description: "You can only order from one store at a time. Please clear your cart to add items from this store.",
              variant: "destructive",
          });
          return prevCart;
      }
      
      const cartItemId = `${product.id}_${variant.id}`;
      const existingItem = prevCart.find(item => item.id === cartItemId);
      const stock = variant.stock;

      let newCart: CartItem[];

      if (existingItem) {
        const newQuantity = existingItem.quantity + quantity;
        if (newQuantity > stock) {
          toast({
            title: "Not enough stock",
            description: `Only ${stock} items available. You already have ${existingItem.quantity} in your cart.`,
            variant: "destructive",
          });
          return prevCart;
        }
        newCart = prevCart.map(item =>
          item.id === cartItemId
            ? { ...item, quantity: newQuantity }
            : item
        );
      } else {
        if (quantity > stock) {
           toast({
            title: "Not enough stock",
            description: `Only ${stock} items available.`,
            variant: "destructive",
          });
          return prevCart;
        }
        const newItem: CartItem = {
          id: cartItemId,
          productId: product.id,
          variantId: variant.id,
          title: product.title,
          size: variant.size,
          color: variant.color,
          price: variant.price,
          mrp: variant.mrp,
          image: product.images[0] || '',
          imageHint: product.title,
          quantity: quantity,
          stock: variant.stock,
          dukaanId: product.dukaanId,
        };
        newCart = [...prevCart, newItem];
      }
      updatePersistentCart(newCart);
      return newCart;
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart(prevCart => {
        const newCart = prevCart.filter(item => item.id !== itemId)
        updatePersistentCart(newCart);
        return newCart;
    });
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity < 1) {
      removeFromCart(itemId);
      return;
    }

    setCart(prevCart => {
        const newCart = prevCart.map(item => {
            if (item.id === itemId) {
                if (quantity > item.stock) {
                    toast({
                    title: "Not enough stock",
                    description: `Only ${item.stock} items available.`,
                    variant: "destructive"
                    });
                    return { ...item, quantity: item.stock };
                }
                return { ...item, quantity: quantity };
            }
            return item;
        });
        updatePersistentCart(newCart);
        return newCart;
    });
  };

  const clearCart = () => {
    setCart([]);
    updatePersistentCart([]);
  };

  return (
    <CartContext.Provider value={{ cart, addVariantToCart, removeFromCart, updateQuantity, clearCart, isCartLoading }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
