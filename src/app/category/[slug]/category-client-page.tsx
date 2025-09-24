
'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ProductCard } from '@/components/product-card';
import type { Product } from '@/lib/types';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

type Category = {
    name: string;
    slug: string;
    subcategories: string[];
}

const slugify = (text: string) => text.toLowerCase().replace(/ & /g, '-').replace(/, /g, '-').replace(/ /g, '-');

function SubcategoryFilters({ category }: { category: Category }) {
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const selectedSubcategory = searchParams.get('subcategory');

    return (
        <div className="flex flex-col gap-1">
            {category.subcategories.map((subcategory) => {
                const subcategorySlug = slugify(subcategory);
                const isActive = selectedSubcategory === subcategorySlug;
                return (
                    <Link
                        key={subcategory}
                        href={isActive ? pathname : `${pathname}?subcategory=${subcategorySlug}`}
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
    )
}

export default function CategoryClientPage({ category, products }: { category: Category, products: Product[] }) {
  const displayedProducts = products;

  return (
    <div className="bg-background">
      <div className="container py-8">
        <Link href="/" className="text-sm text-primary hover:underline mb-6 block">
          &larr; Back to Home
        </Link>
        <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-8 items-start">
          <aside className="w-full md:sticky top-24 self-start hidden md:block">
              <h2 className="text-lg font-semibold text-foreground mb-4">{category.name}</h2>
              <SubcategoryFilters category={category} />
          </aside>
          <main>
              <h1 className="text-2xl font-bold tracking-tight mb-6">
                Buy {category.name} Online
              </h1>

              <div className="md:hidden mb-6">
                <Accordion type="single" collapsible className="w-full bg-card border rounded-lg">
                    <AccordionItem value="filters">
                        <AccordionTrigger className="px-4">
                            <span className="font-semibold">Filter by Subcategory</span>
                        </AccordionTrigger>
                        <AccordionContent className="p-2">
                             <SubcategoryFilters category={category} />
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
              </div>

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
