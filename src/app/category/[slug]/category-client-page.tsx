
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
    <div className="container py-12">
      <Link href="/" className="text-sm text-primary hover:underline mb-4 block">&larr; Back to Home</Link>
      <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl mb-8">
        {category.name}
      </h1>
      <div className="grid md:grid-cols-[240px_1fr] gap-12">
        <aside className="w-full">
            <div className="flex flex-col gap-2">
                {category.subcategories.map((subcategory) => {
                    const subcategorySlug = slugify(subcategory);
                    const isActive = selectedSubcategory === subcategorySlug;
                    return (
                        <Link 
                            key={subcategory} 
                            href={`${pathname}?subcategory=${subcategorySlug}`} 
                            className={cn(
                                "block rounded-lg p-3 text-card-foreground transition-all duration-200 hover:bg-muted font-medium",
                                isActive && "bg-primary/10 text-primary"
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {displayedProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                ))}
            </div>
        </main>
      </div>
    </div>
  );
}
