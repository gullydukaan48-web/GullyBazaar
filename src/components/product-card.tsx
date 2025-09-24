
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Product } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export function ProductCard({ product }: { product: Product }) {
  const firstVariant = product.variants[0];
  const placeholderImage = product.images.length > 0 ? PlaceHolderImages.find(p => p.id === product.images[0]) : null;
  const imageUrl = placeholderImage?.imageUrl || 'https://placehold.co/300x300';
  const imageHint = placeholderImage?.imageHint || product.title;

  const discount = firstVariant.mrp > firstVariant.price 
    ? Math.round(((firstVariant.mrp - firstVariant.price) / firstVariant.mrp) * 100) 
    : 0;

  return (
    <Card className="overflow-hidden flex flex-col">
      <Link href={`/product/${product.id}`}>
        <div className="aspect-square relative overflow-hidden">
          <Image
            alt={product.title}
            className="object-cover transition-transform duration-300 hover:scale-105"
            src={imageUrl}
            fill
            data-ai-hint={imageHint}
          />
        </div>
      </Link>
      <CardContent className="p-4 flex-grow">
        <h3 className="text-lg font-semibold line-clamp-2">
          <Link href={`/product/${product.id}`}>{product.title}</Link>
        </h3>
        <p className="text-sm text-muted-foreground mt-1 line-clamp-3">{product.description}</p>
      </CardContent>
      <CardFooter className="flex flex-col items-start gap-4 p-4 pt-0">
        <div className="flex items-baseline gap-2">
          <span className="text-xl font-bold">₹{firstVariant.price.toFixed(2)}</span>
          {discount > 0 && (
            <>
              <span className="text-sm text-muted-foreground line-through">₹{firstVariant.mrp.toFixed(2)}</span>
              <span className="text-sm font-semibold text-green-600">{discount}% off</span>
            </>
          )}
        </div>
        <Button className="w-full">Add to Cart</Button>
      </CardFooter>
    </Card>
  );
}
