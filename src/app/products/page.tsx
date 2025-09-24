

'use client'

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { products } from "@/lib/data";
import { ProductCard } from "@/components/product-card";

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const category = searchParams.get('category');
  const subcategory = searchParams.get('subcategory');

  // NOTE: This is mock filtering. In a real app, you'd fetch products.
  const filteredProducts = products; 
  
  const title = subcategory?.replace(/-/g, ' ') || category?.replace(/-/g, ' ') || 'All Products';

  return (
    <div className="container py-12">
      <Link href="/" className="text-sm text-primary hover:underline mb-4 block">&larr; Back to Home</Link>
      <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl text-center mb-12 capitalize">
        {title}
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 md:gap-8">
        {filteredProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
