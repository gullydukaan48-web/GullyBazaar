
// src/app/category/[slug]/category-client.tsx
'use client'; // <-- MUST be at the very top

import { useSearchParams } from 'next/navigation';
import CategoryClientPage from './category-client-page'; // This is the existing UI component
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, limit } from 'firebase/firestore';
import type { Product, Category } from '@/lib/types'; 
import { Loader2 } from 'lucide-react';
import { useLocation } from '@/context/location-context';


// Define the props structure expected from the Server Component
type CategoryPageClientProps = {
    params: { slug: string };
    category: Category; // Pass the found category object from the Server Component
}

// Rename the function to clearly indicate it's the client side
export default function CategoryPageClient({ params, category }: CategoryPageClientProps) {
  const { firestore } = useFirebase();
  const searchParams = useSearchParams(); // Client-side hook
  const subcategory = searchParams.get('subcategory');
  const { pincode } = useLocation(); // Client-side hook
  
  // The notFound logic is now handled in the Server Component

  const productsQuery = useMemoFirebase(() => {
    if (!firestore || !pincode) return null;
    
    const queryConstraints = [
        where('pincode', '==', pincode),
        where('category', '==', category.name)
    ];

    return query(collection(firestore, "products"), ...queryConstraints, limit(20));

  }, [firestore, category.name, pincode, subcategory]);

  const { data: products, isLoading } = useCollection<Product>(productsQuery); // Client-side hook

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

  const displayedProducts = products || [];

  return (
    <CategoryClientPage category={category} products={displayedProducts} />
  );
}
