
'use client';

import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import { useCart } from '@/context/cart-context';
import type { Product, Variant } from '@/lib/types';

const giftCardSchema = z.object({
  recipientName: z.string().min(2, { message: "Recipient's name is required." }),
  recipientEmail: z.string().email({ message: "A valid email is required." }),
  senderName: z.string().min(2, { message: "Your name is required." }),
  message: z.string().optional(),
  amount: z.string({ required_error: 'Please select an amount.' }),
});

type GiftCardFormData = z.infer<typeof giftCardSchema>;

const giftCardDesigns = [
  { id: 'generic', title: 'General Gift Card', imageId: '11' },
  { id: 'birthday', title: 'Happy Birthday', imageId: '12' },
  { id: 'anniversary', title: 'Happy Anniversary', imageId: '13' },
];

const amounts = [500, 1000, 2000, 5000];

export default function GiftCardsPage() {
  const { toast } = useToast();
  const { addVariantToCart } = useCart();
  const [selectedDesign, setSelectedDesign] = React.useState(giftCardDesigns[0]);

  const form = useForm<GiftCardFormData>({
    resolver: zodResolver(giftCardSchema),
    defaultValues: {
      recipientName: '',
      recipientEmail: '',
      senderName: '',
      message: '',
    },
  });

  const onSubmit = (data: GiftCardFormData) => {
    const selectedImage = PlaceHolderImages.find(p => p.id === selectedDesign.imageId);
    
    // Create a virtual product and variant for the cart
    const giftCardProduct: Product = {
      id: `gc_${selectedDesign.id}_${data.amount}`,
      title: `${selectedDesign.title} (₹${data.amount})`,
      description: `E-Gift Card for ${data.recipientName}. Message: ${data.message}`,
      category: 'E-Gift Card',
      images: [selectedDesign.imageId],
      variants: []
    };

    const giftCardVariant: Variant = {
      id: `gc_variant_${data.amount}`,
      price: Number(data.amount),
      mrp: Number(data.amount),
      stock: Infinity, // Gift cards are virtual
    };
    
    addVariantToCart(giftCardProduct, giftCardVariant, 1);

    toast({
      title: 'Gift Card Added to Cart!',
      description: `A ₹${data.amount} gift card for ${data.recipientName} has been added.`,
    });
    
    form.reset();
  };
  
  const selectedImage = PlaceHolderImages.find(p => p.id === selectedDesign.imageId);

  return (
    <div className="grid gap-8">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">E-Gift Cards</h1>
            <p className="text-muted-foreground mt-2">The perfect gift for any occasion. Delivered instantly via email.</p>
        </div>
        <Card>
            <div className="grid md:grid-cols-2 gap-0">
                 <div className='p-6 flex flex-col'>
                    <div className="aspect-video relative rounded-lg overflow-hidden border w-full">
                       {selectedImage && (
                         <Image
                            alt={selectedDesign.title}
                            className="object-cover"
                            src={selectedImage.imageUrl}
                            fill
                            data-ai-hint={selectedImage.imageHint}
                         />
                       )}
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-4">
                        {giftCardDesigns.map(design => {
                           const image = PlaceHolderImages.find(p => p.id === design.imageId);
                           return (
                             <button key={design.id} onClick={() => setSelectedDesign(design)} className={cn("relative aspect-video rounded-md overflow-hidden border-2", selectedDesign.id === design.id ? 'border-primary' : 'border-transparent')}>
                                {image && <Image src={image.imageUrl} alt={design.title} fill className="object-cover" />}
                             </button>
                           )
                        })}
                    </div>
                 </div>

                <div className='p-6'>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6">
                            
                            <FormField
                                control={form.control}
                                name="amount"
                                render={({ field }) => (
                                    <FormItem className="space-y-3">
                                    <FormLabel className="font-semibold text-base">Choose Amount</FormLabel>
                                    <FormControl>
                                        <RadioGroup
                                        onValueChange={field.onChange}
                                        defaultValue={field.value}
                                        className="grid grid-cols-2 gap-4"
                                        >
                                        {amounts.map(amount => (
                                            <FormItem key={amount} className="flex items-center">
                                                <FormControl>
                                                    <RadioGroupItem value={String(amount)} id={`amount-${amount}`} />
                                                </FormControl>
                                                <Label htmlFor={`amount-${amount}`} className="ml-3 cursor-pointer">₹{amount}</Label>
                                            </FormItem>
                                        ))}
                                        </RadioGroup>
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <Separator />
                            
                            <h3 className="font-semibold text-base">Recipient Details</h3>

                            <FormField
                            control={form.control}
                            name="recipientName"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>To (Name)</FormLabel>
                                <FormControl>
                                    <Input placeholder="Recipient's Name" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />

                            <FormField
                            control={form.control}
                            name="recipientEmail"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>To (Email)</FormLabel>
                                <FormControl>
                                    <Input placeholder="recipient@example.com" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                            
                            <FormField
                            control={form.control}
                            name="senderName"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>From (Your Name)</FormLabel>
                                <FormControl>
                                    <Input placeholder="Your Name" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                            />

                             <FormField
                                control={form.control}
                                name="message"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Personal Message (Optional)</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="Happy Birthday!" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            
                            <Button type="submit" size="lg">Add to Cart</Button>
                        </form>
                    </Form>
                </div>
            </div>
        </Card>
    </div>
  );
}
