

'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/cart-context';
import { useAuth } from '@/context/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { IndianRupee, CreditCard, Landmark, CircleDotDashed } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Checkbox } from '@/components/ui/checkbox';
import type { CustomerOrder } from '@/lib/types';

const shippingSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  address: z.string().min(5, { message: "Address must be at least 5 characters." }),
  city: z.string().min(2, { message: "City must be at least 2 characters." }),
  pincode: z.string().length(6, { message: "Pincode must be 6 digits." }),
  phone: z.string().regex(/^\d{10}$/, { message: "Phone number must be 10 digits." }),
  paymentMethod: z.enum(['cod', 'card', 'upi'], { required_error: 'You need to select a payment method.' }),
  saveAddress: z.boolean().optional(),
  sameAsShipping: z.boolean().optional(),
});

type ShippingFormData = z.infer<typeof shippingSchema>;

export default function CheckoutPage() {
  const { cart, clearCart } = useCart();
  const { user, addAddress, addOrder } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<ShippingFormData>({
    resolver: zodResolver(shippingSchema),
    defaultValues: {
      name: user?.name || '',
      phone: '',
      address: '',
      city: '',
      pincode: '',
      paymentMethod: 'cod',
      saveAddress: false,
      sameAsShipping: true,
    },
  });

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = 50;
  const total = subtotal + deliveryFee;
  
  const onSubmit = (data: ShippingFormData) => {
    console.log("Order placed:", data);
    
    if (user) {
        if (data.saveAddress) {
            addAddress({
                name: data.name,
                address: data.address,
                city: data.city,
                pincode: data.pincode,
                phone: data.phone,
            });
        }
        
        const newOrder: CustomerOrder = {
            id: `GD${Date.now()}`,
            date: new Date().toISOString(),
            status: 'placed',
            items: cart,
            total: total,
            shippingAddress: {
                name: data.name,
                address: data.address,
                city: data.city,
                pincode: data.pincode,
                phone: data.phone,
            }
        }
        addOrder(newOrder);
    }

    toast({
      title: "Order Placed Successfully!",
      description: "Thank you for your purchase. You will be redirected to your orders page.",
    });
    clearCart();
    setTimeout(() => router.push('/account/orders'), 2000);
  };

  if (cart.length === 0) {
    return (
      <div className="container py-12 text-center">
        <h1 className="text-3xl font-bold tracking-tight">Your Cart is Empty</h1>
        <p className="mt-2 text-lg text-muted-foreground">There's nothing here to check out!</p>
        <Button asChild className="mt-6">
          <Link href="/">Start Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-12">
       <Link href="/cart" className="text-sm text-primary hover:underline mb-4 block">&larr; Back to Cart</Link>
      <h1 className="text-3xl font-bold tracking-tight mb-8">Checkout</h1>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid lg:grid-cols-3 gap-12 items-start">
          <div className="lg:col-span-2 grid gap-8">
            <Card>
              <CardHeader>
                <CardTitle>Shipping Information</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Your Name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Street Address</FormLabel>
                      <FormControl>
                        <Input placeholder="123 Fashion Street" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid md:grid-cols-2 gap-4">
                   <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>City</FormLabel>
                        <FormControl>
                            <Input placeholder="Bangalore" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="pincode"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Pincode</FormLabel>
                        <FormControl>
                            <Input placeholder="560001" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>
                 <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input placeholder="10-digit mobile number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                    control={form.control}
                    name="sameAsShipping"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                            <FormControl>
                                <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                                <FormLabel>
                                Billing address is the same as my shipping address
                                </FormLabel>
                            </div>
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="saveAddress"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                            <FormControl>
                                <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                                <FormLabel>
                                Save this information for next time
                                </FormLabel>
                            </div>
                        </FormItem>
                    )}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payment Method</CardTitle>
              </CardHeader>
              <CardContent>
                 <FormField
                    control={form.control}
                    name="paymentMethod"
                    render={({ field }) => (
                        <FormItem>
                        <FormControl>
                            <RadioGroup
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            className="grid gap-4"
                            >
                            <FormItem>
                                <Label className="flex items-center gap-4 p-4 border rounded-lg cursor-pointer has-[:checked]:bg-primary/10 has-[:checked]:border-primary">
                                    <FormControl>
                                        <RadioGroupItem value="cod" />
                                    </FormControl>
                                    <IndianRupee className="h-6 w-6" />
                                    <div className="grid gap-1">
                                        <span className="font-semibold">Cash on Delivery</span>
                                        <span className="text-sm text-muted-foreground">Pay with cash upon delivery.</span>
                                    </div>
                                </Label>
                            </FormItem>
                             <FormItem>
                                <Label className="flex items-center gap-4 p-4 border rounded-lg cursor-pointer has-[:checked]:bg-primary/10 has-[:checked]:border-primary">
                                    <FormControl>
                                        <RadioGroupItem value="card" />
                                    </FormControl>
                                    <CreditCard className="h-6 w-6" />
                                    <div className="grid gap-1">
                                        <span className="font-semibold">Credit/Debit Card</span>
                                        <span className="text-sm text-muted-foreground">Pay with your card.</span>
                                    </div>
                                </Label>
                            </FormItem>
                            <FormItem>
                                <Label className="flex items-center gap-4 p-4 border rounded-lg cursor-pointer has-[:checked]:bg-primary/10 has-[:checked]:border-primary">
                                    <FormControl>
                                        <RadioGroupItem value="upi" />
                                    </FormControl>
                                     <CircleDotDashed className="h-6 w-6" />
                                    <div className="grid gap-1">
                                        <span className="font-semibold">UPI</span>
                                        <span className="text-sm text-muted-foreground">Pay with any UPI app.</span>
                                    </div>
                                </Label>
                            </FormItem>
                            </RadioGroup>
                        </FormControl>
                        <FormMessage className="pt-4" />
                        </FormItem>
                    )}
                    />
              </CardContent>
            </Card>
          </div>

          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
               {cart.map(item => {
                 const placeholderImage = PlaceHolderImages.find(img => img.id === item.image);
                 const imageUrl = placeholderImage?.imageUrl || 'https://placehold.co/100x100';

                 return (
                    <div key={item.id} className="flex items-center gap-4">
                        <div className="relative h-16 w-16 rounded-md overflow-hidden border">
                            <Image src={imageUrl} alt={item.title} fill className="object-cover" />
                        </div>
                        <div className="flex-grow grid gap-0.5 text-sm">
                            <h3 className="font-medium line-clamp-1">{item.title}</h3>
                            <p className="text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                        <p className="font-medium text-sm">₹{(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                 )
               })}
              <Separator />
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Delivery Fee</span>
                <span>₹{deliveryFee.toFixed(2)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
            </CardContent>
            <div className="p-6 pt-0">
              <Button type="submit" className="w-full" size="lg">Place Order</Button>
            </div>
          </Card>
        </form>
      </Form>
    </div>
  );
}
