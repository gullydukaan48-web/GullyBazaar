

'use client';

import { notFound, useSearchParams } from 'next/navigation';
import { products as mockProducts } from '@/lib/data';
import { categories as categoriesData } from '@/lib/data-categories';
import CategoryClientPage from './category-client-page';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, limit } from 'firebase/firestore';
import type { Product } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { useLocation } from '@/context/location-context';


function CategoryPageContent({ params }: { params: { slug: string } }) {
  const { firestore } = useFirebase();
  const searchParams = useSearchParams();
  const subcategory = searchParams.get('subcategory');
  const { pincode } = useLocation();

  const category = categoriesData.find(c => c.slug === params.slug);

  if (!category) {
    notFound();
  }
  
  const productsQuery = useMemoFirebase(() => {
    if (!firestore || !pincode) return null;
    
    const queryConstraints = [
        where('pincode', '==', pincode),
        where('category', '==', category.name)
    ];

    // This is not efficient for Firestore, but it's a simple way to demonstrate subcategory filtering.
    // A real app would use a more sophisticated data model or a search service like Algolia.
    // if (subcategory) {
    //     queryConstraints.push(where('subcategory', '==', subcategory));
    // }

    return query(collection(firestore, "products"), ...queryConstraints, limit(20));

  }, [firestore, category.name, pincode, subcategory]);

  const { data: products, isLoading } = useCollection<Product>(productsQuery);

  if (isLoading || !pincode) {
    return (
      <div className="container py-12 text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
          <h2 className="mt-4 text-xl font-semibold">
            {pincode ? `Loading Products for ${category.name}...` : 'Please select a location to view products.'}
            </h2>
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

    