
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { CartItem, Product, Variant } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

interface CartContextType {
  cart: CartItem[];
  addVariantToCart: (product: Product, variant: Variant, quantity: number) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    // Load cart from localStorage on initial render
    try {
      const savedCart = localStorage.getItem('gullybazaar-cart');
      if (savedCart) {
        setCart(JSON.parse(savedCart));
      }
    } catch (error) {
      console.error("Failed to parse cart from localStorage", error);
    }
  }, []);

  useEffect(() => {
    // Save cart to localStorage whenever it changes
    try {
        localStorage.setItem('gullybazaar-cart', JSON.stringify(cart));
    } catch (error) {
        console.error("Failed to save cart to localStorage", error);
    }
  }, [cart]);
  
  const addVariantToCart = (product: Product, variant: Variant, quantity: number) => {
    setCart(prevCart => {
      const cartItemId = `${product.id}_${variant.id}`;
      const existingItem = prevCart.find(item => item.id === cartItemId);
      const stock = variant.stock;

      if (existingItem) {
        // If item already exists, update its quantity
        const newQuantity = existingItem.quantity + quantity;
        if (newQuantity > stock) {
          toast({
            title: "Not enough stock",
            description: `Only ${stock} items available. You already have ${existingItem.quantity} in your cart.`,
            variant: "destructive",
          });
          return prevCart;
        }
        return prevCart.map(item =>
          item.id === cartItemId
            ? { ...item, quantity: newQuantity }
            : item
        );
      } else {
        // If item doesn't exist, add it to the cart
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
          image: product.images[0] || '', // Use the first image
          imageHint: product.title, // Add a hint for AI
          quantity: quantity,
          stock: variant.stock,
        };
        return [...prevCart, newItem];
      }
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart(prevCart => prevCart.filter(item => item.id !== itemId));
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity < 1) {
      // Remove item if quantity is less than 1
      removeFromCart(itemId);
      return;
    }

    setCart(prevCart =>
      prevCart.map(item => {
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
      })
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  return (
    <CartContext.Provider value={{ cart, addVariantToCart, removeFromCart, updateQuantity, clearCart }}>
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
