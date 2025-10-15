
'use client';

import React, { useState, useEffect } from 'react';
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
import { IndianRupee, CreditCard, Landmark, CircleDotDashed, Trash2, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Checkbox } from '@/components/ui/checkbox';
import type { Order, Address } from '@/lib/types';
import { cn } from '@/lib/utils';
import { isPincodeServiceable } from '@/lib/pincodes';
import { useLocation } from '@/context/location-context';

export default function CheckoutPage() {
  const { cart, clearCart } = useCart();
  const { user, addAddress, removeAddress, addOrder, isLoading: isAuthLoading } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [selectedAddress, setSelectedAddress] = useState<number | 'new'>('new');
  const { serviceablePincodes, isPincodeLoading } = useLocation();

  const shippingSchema = z.object({
    name: z.string().min(2, { message: "Name must be at least 2 characters." }),
    address: z.string().min(5, { message: "Address must be at least 5 characters." }),
    city: z.string().min(2, { message: "City must be at least 2 characters." }),
    pincode: z.string().length(6, { message: "Pincode must be 6 digits." }).refine(
      (pincode) => isPincodeServiceable(pincode, serviceablePincodes), 
      { message: "Sorry, we do not currently service this pincode." }
    ),
    phone: z.string().regex(/^\d{10}$/, { message: "Phone number must be 10 digits." }),
    paymentMethod: z.enum(['cod', 'card', 'upi'], { required_error: 'You need to select a payment method.' }),
    saveAddress: z.boolean().optional(),
    sameAsShipping: z.boolean().optional(),
  });

  type ShippingFormData = z.infer<typeof shippingSchema>;
  
  useEffect(() => {
    if (!isAuthLoading && !user) {
        router.push('/login?redirect=/checkout&role=customer');
    }
  }, [user, isAuthLoading, router]);


  const form = useForm<ShippingFormData>({
    resolver: zodResolver(shippingSchema),
    defaultValues: {
      name: user?.name || '',
      phone: '',
      address: '',
      city: 'Hyderabad',
      pincode: '',
      paymentMethod: 'cod',
      saveAddress: false,
      sameAsShipping: true,
    },
  });

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = 50;
  const total = subtotal + deliveryFee;
  const paymentMethod = form.watch('paymentMethod');

  const handleAddressSelect = (index: number | 'new') => {
      setSelectedAddress(index);
      if (index !== 'new' && user?.addresses) {
          const address = user.addresses[index];
          if (!isPincodeServiceable(address.pincode, serviceablePincodes)) {
              toast({
                  title: "Address Not Serviceable",
                  description: "The selected address is in an area we don't currently serve. Please choose or add a different address.",
                  variant: "destructive",
              });
              // We set the values, but the form will be invalid if they try to submit
          }
          form.setValue('name', address.name);
          form.setValue('address', address.address);
          form.setValue('city', address.city);
          form.setValue('pincode', address.pincode);
          form.setValue('phone', address.phone);
      } else {
          form.reset({
            name: user?.name || '',
            phone: '', address: '', city: 'Hyderabad', pincode: '',
            paymentMethod: form.getValues('paymentMethod'), saveAddress: false, sameAsShipping: true,
          });
      }
  }

  const handleDeleteAddress = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    removeAddress(index);
    if (selectedAddress === index) {
        handleAddressSelect('new');
    }
  }
  
  const onSubmit = async (data: ShippingFormData) => {
    if (!user || cart.length === 0) return;

    if (selectedAddress === 'new' && data.saveAddress) {
        const newAddress: Address = {
            name: data.name,
            address: data.address,
            city: data.city,
            pincode: data.pincode,
            phone: data.phone,
        };
        // Prevent duplicate addresses
        const addressExists = user.addresses?.some(addr => 
            addr.address === newAddress.address && addr.pincode === newAddress.pincode
        );
        if (!addressExists) {
            addAddress(newAddress);
        }
    }
    
    // All items in cart should have the same dukaanId
    const dukaanId = cart[0].dukaanId;
    if (!dukaanId) {
        toast({
            title: "Order Error",
            description: "Could not determine the store for this order. Please try again.",
            variant: "destructive"
        });
        return;
    }
    
    const newOrder: Omit<Order, 'id'> = {
        customerId: user.id,
        customerName: user.name,
        dukaanId: dukaanId,
        date: new Date().toISOString(),
        status: 'placed',
        statusHistory: [{ status: 'placed', timestamp: new Date().toISOString() }],
        items: cart,
        total: total,
        shippingAddress: {
            name: data.name,
            address: data.address,
            city: data.city,
            pincode: data.pincode,
            phone: data.phone,
        },
        paymentMethod: data.paymentMethod,
        paymentStatus: 'pending',
    };
    
    try {
        await addOrder(newOrder);

        toast({
            title: "Order Placed Successfully!",
            description: "Thank you for your purchase. You will be redirected to your orders page.",
        });
        clearCart();
        setTimeout(() => router.push('/account/orders'), 2000);
    } catch (error: any) {
        // The error is already emitted by the auth context,
        // so we don't need to emit it again here.
        // We can, however, show a user-facing message if we want.
        toast({
          title: "Order Failed",
          description: "Could not place your order due to a permissions issue. Please contact support.",
          variant: "destructive"
        });
    }
  };

  if (isAuthLoading || !user || isPincodeLoading) {
    return (
        <div className="container py-12 text-center">
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
            <p className="mt-4 text-lg text-muted-foreground">Loading your details...</p>
        </div>
    )
  }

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
                {user && user.addresses && user.addresses.length > 0 && (
                  <div className="grid gap-4">
                    <Label className="font-semibold">Select a saved address</Label>
                    <RadioGroup value={String(selectedAddress)} onValueChange={(val) => handleAddressSelect(val === 'new' ? 'new' : Number(val))} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {user.addresses.map((addr, index) => {
                            const isServiceable = isPincodeServiceable(addr.pincode, serviceablePincodes);
                            return (
                                <Label key={index} htmlFor={`address-${index}`} className={cn("flex flex-col p-4 border rounded-lg cursor-pointer has-[:checked]:bg-primary/10 has-[:checked]:border-primary", selectedAddress === index && "bg-primary/10 border-primary", !isServiceable && "cursor-not-allowed bg-muted/50")}>
                                    <div className="flex justify-between items-start">
                                        <div className="grid gap-1 flex-1">
                                            <div className="flex items-center gap-2">
                                                <FormControl>
                                                    <RadioGroupItem value={String(index)} id={`address-${index}`} disabled={!isServiceable} />
                                                </FormControl>
                                                <p className={cn("font-semibold", !isServiceable && "text-muted-foreground")}>{addr.name}</p>
                                            </div>
                                            <div className={cn("text-sm text-muted-foreground pl-6", !isServiceable && "text-destructive/80")}>
                                                <p>{addr.address}</p>
                                                <p>{addr.city}, {addr.pincode}</p>
                                                <p>Phone: {addr.phone}</p>
                                                {!isServiceable && <p className="font-semibold mt-1">Pincode not serviceable</p>}
                                            </div>
                                        </div>
                                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive -mr-2" onClick={(e) => handleDeleteAddress(e, index)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </Label>
                            )
                        })}
                         <Label htmlFor="address-new" className={cn("flex items-center gap-4 p-4 border rounded-lg cursor-pointer has-[:checked]:bg-primary/10 has-[:checked]:border-primary", selectedAddress === 'new' && "bg-primary/10 border-primary")}>
                            <FormControl>
                                <RadioGroupItem value="new" id="address-new" />
                            </FormControl>
                             <p className="font-semibold">Use a new address</p>
                         </Label>
                    </RadioGroup>
                     <Separator />
                  </div>
                )}
               
                <div className={cn("grid gap-4", selectedAddress !== 'new' && 'hidden')}>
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
                                <Input placeholder="Hyderabad" {...field} />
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
                                <Input placeholder="500084" {...field} />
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
                </div>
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
                 {selectedAddress === 'new' && (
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
                 )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Payment Method</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-6">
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
                                        <span className="text-sm text-muted-foreground">Pay securely with your card.</span>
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
                
                 {paymentMethod === 'card' && (
                    <div className="border rounded-lg p-4 grid gap-4">
                        <Label>Enter Card Details</Label>
                        {/* Placeholder for Stripe Elements */}
                        <div id="card-element-placeholder" className="h-10 border rounded-md bg-muted/50 flex items-center justify-center text-sm text-muted-foreground">
                            Secure Card Form
                        </div>
                    </div>
                )}
                 {paymentMethod === 'upi' && (
                    <div className="border rounded-lg p-4 grid gap-4">
                         <Label htmlFor="upi-id">Enter UPI ID</Label>
                         <Input id="upi-id" placeholder="yourname@bank" />
                    </div>
                )}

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
              <Button type="submit" className="w-full" size="lg" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {paymentMethod === 'cod' ? 'Place Order' : 'Proceed to Pay'}
              </Button>
            </div>
          </Card>
        </form>
      </Form>
    </div>
  );
}
