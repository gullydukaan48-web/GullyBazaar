

'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ProductCard } from '@/components/product-card';
import type { Product } from '@/lib/types';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';

type Category = {
    name: string;
    slug: string;
    subcategories: string[];
}

const slugify = (text: string) => text.toLowerCase().replace(/ & /g, '-').replace(/, /g, '-').replace(/ /g, '-');


export default function CategoryClientPage({ category, products }: { category: Category, products: Product[] }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const selectedSubcategory = searchParams.get('subcategory');

  const displayedProducts = products;

  return (
    <div className="bg-background">
      <div className="container py-8">
        <Link href="/" className="text-sm text-primary hover:underline mb-6 block">
          &larr; Back to Home
        </Link>
        <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-8">
          <aside className="w-full md:sticky top-24 self-start">
              <h2 className="text-lg font-semibold text-foreground mb-4">{category.name}</h2>
              <div className="flex flex-col gap-1">
                  {category.subcategories.map((subcategory) => {
                      const subcategorySlug = slugify(subcategory);
                      const isActive = selectedSubcategory === subcategorySlug;
                      return (
                          <Link 
                              key={subcategory} 
                              href={`${pathname}?subcategory=${subcategorySlug}`} 
                              className={cn(
                                  "block rounded-md p-3 text-sm transition-all duration-200 hover:bg-muted font-medium",
                                  isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"
                              )}
                              scroll={false} // Prevents scrolling to top on navigation
                          >
                              {subcategory}
                          </Link>
                      )
                  })}
              </div>
          </aside>
          <main>
              <h1 className="text-2xl font-bold tracking-tight mb-6">
                Buy {category.name} Online
              </h1>
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
                  {displayedProducts.map((product) => (
                      <ProductCard key={product.id} product={product} />
                  ))}
              </div>
          </main>
        </div>
      </div>
    </div>
  );
}
