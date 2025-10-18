
// src/app/category/[slug]/page.tsx

import CategoryPageClient from './category-client'; 
import { categories as categoriesData } from '@/lib/data-categories';
import { notFound } from 'next/navigation';
import type { Category } from '@/lib/types';

// 1. Define the specific type for the dynamic route segment
type CategoryPageParams = {
  // 'slug' corresponds to the folder name '[slug]'
  slug: string;
};

// 2. Define the PageProps interface (Next.js 15+ compatible)
// The params object is now an asynchronous Promise, which is why your build failed
interface CategoryPageProps {
  params: Promise<CategoryPageParams>;
  // Add searchParams if you use them, otherwise omit
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

/**
 * Category Dynamic Page - Server Component
 * NOTE: It must be an 'async' function to correctly handle the 'params' Promise.
 */
export default async function CategoryPage({ params }: CategoryPageProps) {
  // Destructure and await the actual params object
  const { slug } = await params;
  
  // --- Start Server-Side Data Fetching Here ---
  const category = categoriesData.find((c: Category) => c.slug === slug);

  if (!category) {
    notFound();
  }
  // --- End Server-Side Data Fetching ---

  // We are re-integrating the client component here to preserve functionality.
  // The key fix is awaiting the params and passing the resolved values down.
  return <CategoryPageClient params={{ slug }} category={category} />;
}
