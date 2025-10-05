

'use client';

import { notFound, useSearchParams } from 'next/navigation';
import { products as mockProducts } from '@/lib/data';
import { categories as categoriesData } from '@/lib/data-categories';
import CategoryClientPage from './category-client-page';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, limit } from 'firebase/firestore';
import type { Product } from '@/lib/types';
import { Loader2 } from 'lucide-react';


function CategoryPageContent({ params }: { params: { slug: string } }) {
  const { firestore } = useFirebase();
  const searchParams = useSearchParams();
  const subcategory = searchParams.get('subcategory');

  const category = categoriesData.find(c => c.slug === params.slug);

  if (!category) {
    notFound();
  }
  
  // A real app would have a more complex query system.
  // For now, we query a top-level `products` collection which should be populated
  // by a function that aggregates products from different dukaans.
  // The filter for category is very basic.
  const productsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, "products"), where('category', '==', category.name), limit(20));
  }, [firestore, category.name]);

  const { data: products, isLoading } = useCollection<Product>(productsQuery);

  if (isLoading) {
    return (
      <div className="container py-12 text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
          <h2 className="mt-4 text-xl font-semibold">Loading Products...</h2>
      </div>
    )
  }

  // NOTE: This is mock filtering. In a real app, you'd fetch products based on category/subcategory.
  const displayedProducts = products || [];

  return (
    <CategoryClientPage category={category} products={displayedProducts} />
  );
}


export default function CategoryPage({ params }: { params: { slug: string } }) {
    return <CategoryPageContent params={params} />;
}

