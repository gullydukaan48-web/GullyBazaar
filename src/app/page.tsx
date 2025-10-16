

'use client';

import Link from 'next/link';
import Image from 'next/image';
import { categories } from '@/lib/data-categories';
import { ProductCard } from '@/components/product-card';
import { Button } from '@/components/ui/button';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import type { Product } from '@/lib/types';
import { collection, limit, query, where } from 'firebase/firestore';
import { Loader2, MapPin } from 'lucide-react';
import { useLocation } from '@/context/location-context';

const slugify = (text: string) => text.toLowerCase().replace(/ & /g, '-').replace(/, /g, '-').replace(/ /g, '-');


export default function HomePage() {
  const { firestore } = useFirebase();
  const { pincode, isPincodeLoading } = useLocation();

  const trendingProductsQuery = useMemoFirebase(() => {
    if (!firestore || !pincode) return null;
    return query(
        collection(firestore, 'products'), 
        where('pincode', '==', pincode),
        limit(10)
    );
  }, [firestore, pincode]);

  const { data: trendingProducts, isLoading: areProductsLoading } = useCollection<Product>(trendingProductsQuery);

  const isLoading = isPincodeLoading || areProductsLoading;

  return (
    <>
      <section className="w-full py-12 md:py-24 bg-muted/20">
         <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">
                From groceries to gadgets, shop from your trusted local Dukaan — delivered faster than ever with GullyBazaar.
              </h1>
              <p className="max-w-[800px] text-primary font-semibold md:text-xl pt-4">
                Your local dukaan, now just a tap away.
              </p>
              <div className="pt-4">
                <Button asChild size="lg">
                  <Link href="#categories">
                    Shop by Category
                  </Link>
                </Button>
              </div>
            </div>
          </div>
      </section>

      <section id="categories" className="w-full py-8 md:py-12">
        <div className="container px-4 md:px-6">
           <h2 className="text-2xl font-bold tracking-tighter sm:text-3xl md:text-4xl text-center mb-8">Shop by Category</h2>
           <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
            {categories.map((category) => (
              <Link key={category.name} href={`/category/${slugify(category.name)}`} className="group flex flex-col overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-1">
                <div className="relative w-full aspect-square">
                    <Image 
                      src={category.imageUrl} 
                      alt={category.name} 
                      fill
                      className="object-contain p-2"
                      data-ai-hint={category.hint}
                    />
                </div>
                <div className='p-4 pt-0 flex flex-col flex-grow'>
                  <h3 className="text-base font-semibold text-foreground group-hover:text-primary mb-2 min-h-fit">{category.name}</h3>
                  <p className='text-xs text-muted-foreground select-none'>{category.subcategories.join(', ')}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      
       <section className="w-full py-8 md:py-12 bg-muted/20">
        <div className="container px-4 md:px-6">
           <h2 className="text-2xl font-bold tracking-tighter sm:text-3xl md:text-4xl text-center mb-8">Trending Products</h2>
           {isLoading && (
             <div className="flex justify-center p-8">
               <Loader2 className="h-10 w-10 animate-spin" />
             </div>
           )}
           {!isPincodeLoading && pincode && trendingProducts && trendingProducts.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
              {trendingProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
           )}
            {!isLoading && !pincode && (
                <div className="text-center py-12 border-2 border-dashed rounded-lg">
                    <MapPin className="mx-auto h-12 w-12 text-muted-foreground" />
                    <p className="mt-4 text-lg font-semibold">Set your location to start shopping</p>
                    <p className="text-muted-foreground mt-1">Select a pincode in the header to see trending products in your area.</p>
                </div>
            )}
           {!isLoading && pincode && (!trendingProducts || trendingProducts.length === 0) && (
              <div className="text-center py-12 border-2 border-dashed rounded-lg">
                <p className="text-muted-foreground">No trending products available in your area at the moment.</p>
              </div>
           )}
        </div>
      </section>
    </>
  );
}
