

'use client';

import { Suspense } from 'react';
import { useSearchParams, useRouter, redirect } from 'next/navigation';
import Link from 'next/link';
import { ProductCard } from "@/components/product-card";
import { categories as allCategories } from '@/lib/data-categories';
import type { Product } from '@/lib/types';
import React, { useState, useMemo } from 'react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, limit } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { useLocation } from '@/context/location-context';

const slugify = (text: string) => text.toLowerCase().replace(/ & /g, '-').replace(/, /g, '-').replace(/ /g, '-');


function SearchResults() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryParam = searchParams.get('q');
  
  const { firestore } = useFirebase();
  const { pincode } = useLocation();

  // Redirect if query matches a category/subcategory exactly
  if (queryParam) {
    const lowercasedQuery = queryParam.toLowerCase();
    
    const matchingCategory = allCategories.find(c => c.name.toLowerCase() === lowercasedQuery);
    if (matchingCategory) {
      redirect(`/category/${matchingCategory.slug}`);
    }

    for (const category of allCategories) {
      const matchingSubcategory = category.subcategories.find(sub => sub.toLowerCase() === lowercasedQuery);
      if (matchingSubcategory) {
        redirect(`/category/${category.slug}?subcategory=${slugify(matchingSubcategory)}`);
      }
    }
  }

  // --- Firestore Search ---
  // A real search would use a dedicated service like Algolia/Elasticsearch.
  // Firestore's querying is limited. We'll do a basic "start with" query on title within the selected pincode.
  const productsQuery = useMemoFirebase(() => {
    if (!firestore || !queryParam || !pincode) return null;
    return query(
        collection(firestore, "products"), 
        where('pincode', '==', pincode),
        where('title', '>=', queryParam),
        where('title', '<=', queryParam + '\uf8ff'),
        limit(20)
    );
  }, [firestore, queryParam, pincode]);

  const { data: products, isLoading } = useCollection<Product>(productsQuery);

  const [sortOption, setSortOption] = useState(searchParams.get('sort') || 'relevance');

  const sortedProducts = useMemo(() => {
    if (!products) return [];
    const sorted = [...products];
    switch (sortOption) {
        case 'price_asc':
            sorted.sort((a, b) => (a.variants[0]?.price || 0) - (b.variants[0]?.price || 0));
            break;
        case 'price_desc':
            sorted.sort((a, b) => (b.variants[0]?.price || 0) - (a.variants[0]?.price || 0));
            break;
        case 'rating':
             sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));
            break;
        case 'relevance':
        default:
            // The default Firestore query order acts as our "relevance"
            break;
    }
    return sorted;
  }, [products, sortOption]);

  if (!pincode) {
    return (
       <div className="text-center py-16">
          <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl mb-4">
            Select a location
          </h1>
          <p className="text-lg text-muted-foreground">
            Please set a pincode in the header to search for products.
          </p>
        </div>
    )
  }

  return (
    <div className="container py-12">
      
      {queryParam ? (
        <>
          <div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl">
                Search results for "{queryParam}"
              </h1>
              {!isLoading && (
                <p className="text-muted-foreground mt-2">
                  {sortedProducts.length} {sortedProducts.length === 1 ? 'product' : 'products'} found in {pincode}.
                </p>
              )}
            </div>
             <div className="flex items-center gap-2">
                <Label htmlFor="sort" className="text-sm">Sort by:</Label>
                <Select value={sortOption} onValueChange={setSortOption}>
                    <SelectTrigger id="sort" className="w-40">
                        <SelectValue placeholder="Sort" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="relevance">Relevance</SelectItem>
                        <SelectItem value="price_asc">Price: Low to High</SelectItem>
                        <SelectItem value="price_desc">Price: High to Low</SelectItem>
                        <SelectItem value="rating">Top Rated</SelectItem>
                    </SelectContent>
                </Select>
            </div>
          </div>
          

          {isLoading && (
            <div className="text-center py-16">
              <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
              <p className="mt-4 text-lg text-muted-foreground">Searching for products...</p>
            </div>
          )}

          {!isLoading && sortedProducts.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 md:gap-8">
              {sortedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {!isLoading && sortedProducts.length === 0 && (
            <div className="text-center py-16">
              <p className="text-lg text-muted-foreground">No products found matching your search in this area.</p>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-16">
          <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl mb-4">
            Search for products
          </h1>
          <p className="text-lg text-muted-foreground">
            Use the search bar above to find products by name, category, or description.
          </p>
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
    return (
        <Suspense fallback={
          <div className="container py-12 text-center">
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
          </div>
        }>
            <SearchResults />
        </Suspense>
    )
}

    