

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
  const queryWords = lowercasedQuery.split(' ').filter(w => w.length > 0);

  const filteredProducts = products.map(product => {
    let score = 0;
    const productText = `
      ${product.title.toLowerCase()} 
      ${product.description.toLowerCase()} 
      ${product.category.toLowerCase()} 
      ${product.details ? Object.values(product.details).join(' ').toLowerCase() : ''}
    `;

    queryWords.forEach(word => {
      if (productText.includes(word)) {
        score++;
      }
    });

    return { product, score };
  })
  .filter(item => item.score > 0)
  .sort((a, b) => b.score - a.score)
  .map(item => item.product);

  return filteredProducts;
}


function SearchResults() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get('q');
  
  if (query) {
    const lowercasedQuery = query.toLowerCase();
    
    // Check for category/subcategory matches for redirect
    const matchingCategory = allCategories.find(c => c.name.toLowerCase().includes(lowercasedQuery));
    if (matchingCategory && matchingCategory.name.toLowerCase() === lowercasedQuery) {
      redirect(`/category/${matchingCategory.slug}`);
    }

    for (const category of allCategories) {
      const matchingSubcategory = category.subcategories.find(sub => sub.toLowerCase().includes(lowercasedQuery));
      if (matchingSubcategory && matchingSubcategory.toLowerCase() === lowercasedQuery) {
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
