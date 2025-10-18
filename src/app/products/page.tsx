
'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ProductCard } from "@/components/product-card";

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const category = searchParams.get('category');
  const subcategory = searchParams.get('subcategory');

  // NOTE: This page used to rely on mock data which has been removed.
  // In a real app, you would fetch products based on the category/subcategory.
  const filteredProducts: any[] = []; 
  
  const title = subcategory?.replace(/-/g, ' ') || category?.replace(/-/g, ' ') || 'All Products';

  return (
    <div className="container py-12">
      <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl text-center mb-12 capitalize">
        {title}
      </h1>
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 md:gap-8">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
            <p className="text-lg text-muted-foreground">No products found for this category.</p>
            <p className="text-sm text-muted-foreground mt-2">This page is a placeholder. Product fetching would be implemented here.</p>
            <Link href="/" className="mt-4 inline-block text-primary hover:underline">
                &larr; Back to Home
            </Link>
        </div>
      )}
    </div>
  );
}
