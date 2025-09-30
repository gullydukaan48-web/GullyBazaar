

'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/context/cart-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Minus, Plus, Trash2, ShoppingCart } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/context/auth-context';

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart, clearCart } = useCart();
  const { user } = useAuth();

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = 50; // Example delivery fee
  const total = subtotal + deliveryFee;
  
  const checkoutHref = user ? '/checkout' : '/login?redirect=/checkout&role=customer';

  if (cart.length === 0) {
    return (
        <div className="container py-12 text-center">
            <ShoppingCart className="mx-auto h-24 w-24 text-muted-foreground" />
            <h1 className="mt-4 text-3xl font-bold tracking-tight">Your Cart is Empty</h1>
            <p className="mt-2 text-lg text-muted-foreground">Looks like you haven't added anything to your cart yet.</p>
            <Button asChild className="mt-6">
                <Link href="/">Start Shopping</Link>
            </Button>
        </div>
    )
  }

  return (
    <div className="container py-12">
      <h1 className="text-3xl font-bold tracking-tight mb-8">My Cart</h1>
      <div className="grid lg:grid-cols-3 gap-12 items-start">
        <div className="lg:col-span-2 flex flex-col gap-6">
          {cart.map(item => {
            const placeholderImage = PlaceHolderImages.find(img => img.id === item.image);
            const imageUrl = placeholderImage?.imageUrl || 'https://placehold.co/100x100';
            
            return (
                <Card key={item.id} className="flex items-center p-4">
                    <div className="relative h-24 w-24 rounded-md overflow-hidden mr-4">
                        <img src={imageUrl} alt={item.title} className="object-cover w-full h-full" data-ai-hint={item.imageHint} />
                    </div>
                    <div className="flex-grow grid gap-1">
                        <h3 className="font-semibold">{item.title}</h3>
                        <p className="text-sm text-muted-foreground">
                            {item.size && `Size: ${item.size}`} {item.color && `Color: ${item.color}`}
                        </p>
                        <p className="font-semibold">₹{item.price.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center border rounded-md">
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1}>
                                <Minus className="h-4 w-4" />
                            </Button>
                            <span className="w-8 text-center text-sm">{item.quantity}</span>
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                                <Plus className="h-4 w-4" />
                            </Button>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => removeFromCart(item.id)}>
                            <Trash2 className="h-5 w-5 text-destructive" />
                        </Button>
                    </div>
                </Card>
            )
          })}
           <Button variant="outline" className="w-fit" onClick={clearCart}>Clear Cart</Button>
        </div>

        <Card className="sticky top-24">
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Fee</span>
              <span>₹{deliveryFee.toFixed(2)}</span>
            </div>
            <Separator />
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="promo-code">Promo Code</Label>
              <div className="flex gap-2">
                <Input id="promo-code" placeholder="Enter promo code" />
                <Button variant="outline">Apply</Button>
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full" size="lg" asChild>
                <Link href={checkoutHref}>Proceed to Checkout</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
