'use client';

import { useState, useEffect } from 'react';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Star, Minus, Plus, Loader2 } from 'lucide-react';
import type { Product, Variant } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useCart } from '@/context/cart-context';
import { useToast } from '@/hooks/use-toast';
import { useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';

export default function ProductDetailPage({ params }: { params: { id: string } }) {
  const { cart, addVariantToCart, updateQuantity } = useCart();
  const { toast } = useToast();
  const { firestore } = useFirebase();

  // This is not ideal as it doesn't know which user has the product.
  // In a real app, the product ID might be `dukaanId_productId` or
  // you might need to query for the product.
  // For now, we assume a top-level `products` collection.
  const productRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'products', params.id);
  }, [firestore, params.id]);

  const { data: product, isLoading } = useDoc<Product>(productRef);

  const [selectedVariant, setSelectedVariant] = useState<Variant | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);
  
  useEffect(() => {
    if (product && product.variants.length > 0 && !selectedVariant) {
        setSelectedVariant(product.variants[0]);
    }
  }, [product, selectedVariant]);


  if (isLoading) {
    return (
      <div className="container mx-auto max-w-5xl py-12 flex justify-center">
        <Loader2 className="h-16 w-16 animate-spin" />
      </div>
    );
  }

  if (!product) {
    notFound();
  }
  
  if (!selectedVariant) {
    // This can happen if a product has no variants.
    // Or if product is loading.
     return (
      <div className="container mx-auto max-w-5xl py-12 flex justify-center">
        <Loader2 className="h-16 w-16 animate-spin" />
      </div>
    );
  }
  
  const cartItemId = `${product.id}_${selectedVariant.id}`;
  const itemInCart = cart.find(item => item.id === cartItemId);
  const stock = selectedVariant.stock;
  const cartQuantity = itemInCart?.quantity || 0;

  const handleVariantChange = (variantId: string) => {
    const newVariant = product.variants.find(v => v.id === variantId);
    setSelectedVariant(newVariant);
    setQuantity(1); // Reset quantity when variant changes
  };
  
  const uniqueSizes = Array.from(new Set(product.variants.map(v => v.size).filter(Boolean)));
  const uniqueColors = Array.from(new Set(product.variants.map(v => v.color).filter(Boolean)));

  const handleQuantityChange = (amount: number) => {
    const newQuantity = quantity + amount;
    if (newQuantity > stock) {
        toast({
            title: "Not enough stock",
            description: `Only ${stock} items available.`,
            variant: "destructive"
        });
        setQuantity(stock);
    } else {
        setQuantity(prev => Math.max(1, prev + amount));
    }
  };
  
  const handleAddToCart = () => {
    if (product && selectedVariant) {
        if (stock < 1) {
             toast({
                title: "Out of Stock",
                description: "This item is currently out of stock.",
                variant: "destructive",
            });
            return;
        }
      addVariantToCart(product, selectedVariant, quantity);
      toast({
        title: "Added to Cart",
        description: `${quantity} x ${product.title} (${selectedVariant.size || ''} ${selectedVariant.color || ''}) has been added to your cart.`,
      });
    }
  }

  const placeholderImage = product.images.length > 0 ? PlaceHolderImages.find(p => p.id === product.images[0]) : null;
  const imageUrl = placeholderImage?.imageUrl || 'https://placehold.co/600x600';
  const imageHint = placeholderImage?.imageHint || product.title;

  return (
    <div className="container mx-auto max-w-5xl py-12">
      <div className="grid md:grid-cols-2 gap-12">
        <div>
          <div className="aspect-square relative rounded-lg overflow-hidden border">
             <Image
                alt={product.title}
                className="object-cover"
                src={imageUrl}
                fill
                data-ai-hint={imageHint}
              />
          </div>
          {/* TODO: Add image gallery for multiple images */}
        </div>
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{product.title}</h1>
            <p className="text-muted-foreground mt-2">{product.description}</p>
          </div>

           <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 text-yellow-500">
                    <Star className="w-5 h-5 fill-current" />
                    <Star className="w-5 h-5 fill-current" />
                    <Star className="w-5 h-5 fill-current" />
                    <Star className="w-5 h-5 fill-current" />
                    <Star className="w-5 h-5 text-muted-foreground fill-muted" />
                </div>
                <span className="text-muted-foreground text-sm">(123 reviews)</span>
           </div>

          <div>
            <span className="text-3xl font-bold">₹{selectedVariant.price.toFixed(2)}</span>
            {selectedVariant.mrp > selectedVariant.price && (
              <span className="ml-4 text-xl text-muted-foreground line-through">₹{selectedVariant.mrp.toFixed(2)}</span>
            )}
          </div>
          
          <Separator />

          {uniqueSizes.length > 0 && (
             <div className="grid gap-4">
                <Label className="text-lg font-medium">Size</Label>
                <RadioGroup value={selectedVariant.size} onValueChange={(value) => {
                  const newVariant = product.variants.find(v => v.size === value && v.color === selectedVariant.color) || product.variants.find(v => v.size === value);
                  if (newVariant) handleVariantChange(newVariant.id);
                }} className="flex flex-wrap gap-2">
                  {uniqueSizes.map(size => (
                    <div key={size}>
                        <RadioGroupItem value={size!} id={`size-${size}`} className="peer sr-only" />
                        <Label htmlFor={`size-${size}`} className={cn(
                            "flex h-10 w-10 items-center justify-center rounded-md border text-sm",
                            "cursor-pointer peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary peer-data-[state=checked]:text-primary-foreground"
                        )}>
                            {size}
                        </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
          )}

          {uniqueColors.length > 0 && (
               <div className="grid gap-4">
                <Label className="text-lg font-medium">Color</Label>
                 <RadioGroup value={selectedVariant.color} onValueChange={(value) => {
                  const newVariant = product.variants.find(v => v.color === value && v.size === selectedVariant.size) || product.variants.find(v => v.color === value);
                  if (newVariant) handleVariantChange(newVariant.id);
                }} className="flex flex-wrap gap-2">
                  {uniqueColors.map(color => (
                    <div key={color}>
                        <RadioGroupItem value={color!} id={`color-${color}`} className="peer sr-only" />
                        <Label htmlFor={`color-${color}`} className={cn(
                            "flex h-10 items-center justify-center rounded-md border px-4 text-sm",
                            "cursor-pointer peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary peer-data-[state=checked]:text-primary-foreground"
                        )}>
                            {color}
                        </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
          )}

          <div className="flex items-center gap-4">
            <div className="flex items-center border rounded-md">
                <Button variant="ghost" size="icon" onClick={() => handleQuantityChange(-1)} disabled={quantity <= 1}>
                    <Minus className="h-4 w-4" />
                </Button>
                <span className="w-12 text-center">{quantity}</span>
                 <Button variant="ghost" size="icon" onClick={() => handleQuantityChange(1)} disabled={quantity >= stock}>
                    <Plus className="h-4 w-4" />
                </Button>
            </div>
             <Button size="lg" className="flex-1" onClick={handleAddToCart} disabled={stock === 0 || cartQuantity >= stock}>
                {stock === 0 ? "Out of Stock" : "Add to Cart"}
             </Button>
          </div>
          {stock > 0 && stock < 5 && (
            <p className="text-sm text-destructive font-medium">Only {stock} left in stock!</p>
          )}
          
          <Separator />

          <div className="grid gap-2 text-sm">
            <h3 className="text-lg font-medium">Product Details</h3>
            {product.details?.fabric && <p><span className="font-semibold">Fabric:</span> {product.details.fabric}</p>}
            {product.details?.color && <p><span className="font-semibold">Color:</span> {product.details.color}</p>}
            {product.details?.countryOfOrigin && <p><span className="font-semibold">Country of Origin:</span> {product.details.countryOfOrigin}</p>}
          </div>

        </div>
      </div>
    </div>
  );
}
