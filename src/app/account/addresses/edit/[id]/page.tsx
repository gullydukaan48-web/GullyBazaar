
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter, useParams } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import React from 'react';
import { isPincodeServiceable } from '@/lib/pincodes';
import { useLocation } from '@/context/location-context';

export default function EditAddressPage() {
  const router = useRouter();
  const params = useParams();
  const { user, updateAddress } = useAuth();
  const { toast } = useToast();
  const { serviceablePincodes } = useLocation();

  const addressSchema = z.object({
    name: z.string().min(2, { message: "Name must be at least 2 characters." }),
    address: z.string().min(5, { message: "Address must be at least 5 characters." }),
    city: z.string().min(2, { message: "City must be at least 2 characters." }),
    pincode: z.string().length(6, { message: "Pincode must be 6 digits." }).refine(
      (pincode) => isPincodeServiceable(pincode, serviceablePincodes), 
      { message: "Sorry, we do not currently service this pincode." }
    ),
    phone: z.string().regex(/^\d{10}$/, { message: "Phone number must be 10 digits." }),
  });
  
  type AddressFormData = z.infer<typeof addressSchema>;

  const addressId = params.id ? Number(params.id) : -1;
  const addressToEdit = user?.addresses?.[addressId];

  const form = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      name: '',
      address: '',
      city: '',
      pincode: '',
      phone: '',
    },
  });

  React.useEffect(() => {
    if (addressToEdit) {
      form.reset(addressToEdit);
    } else if (addressId !== -1) {
      // If address not found, redirect
      toast({
        title: 'Address not found',
        description: 'The address you are trying to edit does not exist.',
        variant: 'destructive',
      });
      router.replace('/account/addresses');
    }
  }, [addressToEdit, router, form, addressId, toast]);


  const onSubmit = (data: AddressFormData) => {
    if (addressId !== -1) {
        updateAddress(addressId, data);
        toast({
        title: 'Address Updated',
        description: 'Your address has been updated successfully.',
        });
        router.push('/account/addresses');
    }
  };
  
  if (addressId === -1 || !addressToEdit) {
    return <p>Loading or address not found...</p>;
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Edit Address</CardTitle>
        <CardDescription>Update the details for your shipping address.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6">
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
                    <Input placeholder="House No, Street, Landmark" {...field} />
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
                      <Input placeholder="e.g., Hyderabad" {...field} />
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
                      <Input placeholder="e.g., 500084" {...field} />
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
                    <Input placeholder="10-digit mobile number" type="tel" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" asChild>
                <Link href="/account/addresses">Cancel</Link>
              </Button>
              <Button type="submit">Save Changes</Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
