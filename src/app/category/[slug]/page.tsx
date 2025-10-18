
// src/app/category/[slug]/page.tsx
import { notFound } from 'next/navigation';
import { categories as categoriesData } from '@/lib/data-categories';
import CategoryPageClient from './category-client';
import type { Category } from '@/lib/types';


export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const category = categoriesData.find((c: Category) => c.slug === params.slug);

  if (!category) {
    notFound();
  }
  
  // Pass the necessary props to the Client Component
  return <CategoryPageClient params={params} category={category} />;
}
