
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Product } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Badge } from './ui/badge';
import { Clock } from 'lucide-react';
import { useCart } from '@/context/cart-context';
import { useToast } from '@/hooks/use-toast';

export function ProductCard({ product }: { product: Product }) {
  const { addVariantToCart } = useCart();
  const { toast } = useToast();
  
  const firstVariant = product.variants[0];
  if (!firstVariant) return null; // Should not happen if product has variants

  const placeholderImage = product.images.length > 0 ? PlaceHolderImages.find(p => p.id === product.images[0]) : null;
  const imageUrl = placeholderImage?.imageUrl || 'https://placehold.co/300x300';
  const imageHint = placeholderImage?.imageHint || product.title;

  const discount = firstVariant.mrp > firstVariant.price 
    ? Math.round(((firstVariant.mrp - firstVariant.price) / firstVariant.mrp) * 100) 
    : 0;
    
  const handleAddToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault(); // prevent navigation
    e.stopPropagation(); // prevent card click
    addVariantToCart(product, firstVariant, 1);
    toast({
      title: "Added to Cart",
      description: `1 x ${product.title} has been added to your cart.`,
    });
  };

  return (
    <Card className="overflow-hidden flex flex-col group border-2 border-transparent hover:border-primary/50 transition-all duration-300 shadow-none hover:shadow-lg rounded-xl">
        <Link href={`/product/${product.id}`} className="block p-4">
            <div className="aspect-square relative overflow-hidden rounded-md">
                <Image
                    alt={product.title}
                    className="object-contain transition-transform duration-300 group-hover:scale-105"
                    src={imageUrl}
                    fill
                    data-ai-hint={imageHint}
                />
                 {discount > 0 && (
                    <Badge variant="destructive" className="absolute top-2 left-2">{discount}% OFF</Badge>
                )}
            </div>
        </Link>
      <CardContent className="p-4 pt-0 flex-grow grid gap-2">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="w-3 h-3" />
            <span>12 MINS</span>
        </div>
        <h3 className="text-sm font-medium line-clamp-2 h-10">
          <Link href={`/product/${product.id}`}>{product.title}</Link>
        </h3>
        {firstVariant.size && <p className="text-sm text-muted-foreground">{firstVariant.size}</p>}
      </CardContent>
      <CardFooter className="flex items-center justify-between p-4 pt-0">
        <div className="flex flex-col items-start">
            <span className="text-base font-bold">₹{firstVariant.price.toFixed(2)}</span>
            {discount > 0 && (
                <span className="text-xs text-muted-foreground line-through">₹{firstVariant.mrp.toFixed(2)}</span>
            )}
        </div>
        <Button variant="outline" className="border-primary text-primary hover:bg-primary/10 hover:text-primary font-bold" onClick={handleAddToCart}>ADD</Button>
      </CardFooter>
    </Card>
  );
}
