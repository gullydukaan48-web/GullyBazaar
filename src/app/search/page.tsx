
'use client';

import { Suspense } from 'react';
import { useSearchParams, useRouter, redirect } from 'next/navigation';
import Link from 'next/link';
import { products } from "@/lib/data";
import { ProductCard } from "@/components/product-card";
import { categories as allCategories } from '@/lib/data-categories';
import type { Product } from '@/lib/types';
import React from 'react';

const slugify = (text: string) => text.toLowerCase().replace(/ & /g, '-').replace(/, /g, '-').replace(/ /g, '-');

function searchProducts(query: string): Product[] {
  if (!query) {
    return [];
  }

  const lowercasedQuery = query.toLowerCase();

  const matchingCategories = allCategories
    .filter(category => 
      category.name.toLowerCase().includes(lowercasedQuery) || 
      category.subcategories.some(sub => sub.toLowerCase().includes(lowercasedQuery))
    )
    .map(c => c.name.toLowerCase());

  const filteredProducts = products.filter(product => {
    const inCategory = matchingCategories.includes(product.category.toLowerCase());
    const titleMatch = product.title.toLowerCase().includes(lowercasedQuery);
    const descriptionMatch = product.description.toLowerCase().includes(lowercasedQuery);
    const detailsMatch = product.details && Object.values(product.details).some(value => value?.toString().toLowerCase().includes(lowercasedQuery));
    
    return inCategory || titleMatch || descriptionMatch || detailsMatch;
  });

  return filteredProducts;
}

function SearchResults() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q');
  
  // Redirect logic
  if (query) {
    const lowercasedQuery = query.toLowerCase();
    
    // Check for exact match with a main category
    const matchingCategory = allCategories.find(c => c.name.toLowerCase() === lowercasedQuery);
    if (matchingCategory) {
      redirect(`/category/${matchingCategory.slug}`);
    }

    // Check for exact match with a sub-category
    for (const category of allCategories) {
      const matchingSubcategory = category.subcategories.find(sub => sub.toLowerCase() === lowercasedQuery);
      if (matchingSubcategory) {
        redirect(`/category/${category.slug}?subcategory=${slugify(matchingSubcategory)}`);
      }
    }
  }

  const filteredProducts = searchProducts(query || '');

  return (
    <div className="container py-12">
      <Link href="/" className="text-sm text-primary hover:underline mb-8 block">&larr; Back to Home</Link>
      
      {query ? (
        <>
          <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl text-center mb-4">
            Search results for "{query}"
          </h1>
          <p className="text-center text-muted-foreground mb-12">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'} found.
          </p>

          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 md:gap-8">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-lg text-muted-foreground">No products found matching your search.</p>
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
        <Suspense fallback={<div>Loading...</div>}>
            <SearchResults />
        </Suspense>
    )
}
