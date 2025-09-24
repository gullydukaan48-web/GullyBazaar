

import { notFound } from 'next/navigation';
import { products } from '@/lib/data';
import { categories as categoriesData } from '@/lib/data-categories';
import CategoryClientPage from './category-client-page';


export default function CategoryPage({ params }: { params: { slug: string } }) {
  const category = categoriesData.find(c => c.slug === params.slug);

  if (!category) {
    notFound();
  }
  
  // NOTE: This is mock filtering. In a real app, you'd fetch products based on category/subcategory.
  const displayedProducts = products;

  return (
    <CategoryClientPage category={category} products={displayedProducts} />
  );
}
