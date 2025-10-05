
'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ProductCard } from '@/components/product-card';
import type { Product } from '@/lib/types';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import React, { useState, useMemo } from 'react';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';

type Category = {
    name: string;
    slug: string;
    subcategories: string[];
}

const slugify = (text: string) => text.toLowerCase().replace(/ & /g, '-').replace(/, /g, '-').replace(/ /g, '-');

function Filters({ category }: { category: Category }) {
    const searchParams = useSearchParams();
    const pathname = usePathname();
    const selectedSubcategory = searchParams.get('subcategory');

    return (
        <div className="flex flex-col gap-1">
             <Link
                href={pathname}
                className={cn(
                    "block rounded-md p-3 text-sm transition-all duration-200 hover:bg-muted font-medium",
                    !selectedSubcategory ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"
                )}
                scroll={false}
            >
                All {category.name}
            </Link>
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
                        scroll={false}
                    >
                        {subcategory}
                    </Link>
                )
            })}
        </div>
    )
}

export default function CategoryClientPage({ category, products }: { category: Category, products: Product[] }) {
  const searchParams = useSearchParams();
  const [sortOption, setSortOption] = useState(searchParams.get('sort') || 'relevance');
  const maxPrice = useMemo(() => Math.max(...products.map(p => p.variants[0]?.price || 0), 100), [products]);
  const [priceRange, setPriceRange] = useState([0, maxPrice]);

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = products.filter(p => p.variants[0] && p.variants[0].price >= priceRange[0] && p.variants[0].price <= priceRange[1]);
    
    switch (sortOption) {
        case 'price_asc':
            filtered.sort((a, b) => (a.variants[0]?.price || 0) - (b.variants[0]?.price || 0));
            break;
        case 'price_desc':
            filtered.sort((a, b) => (b.variants[0]?.price || 0) - (a.variants[0]?.price || 0));
            break;
        case 'rating':
            filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
            break;
        case 'relevance':
        default:
            // No default sorting, assuming relevance is the initial order from DB
            break;
    }
    return filtered;
  }, [products, sortOption, priceRange]);

  const handlePriceCommit = (value: number[]) => {
    setPriceRange(value);
  }

  return (
    <div className="bg-background">
      <div className="container py-8">
        <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-8 items-start">
          <aside className="w-full md:sticky top-24 self-start hidden md:block border rounded-lg p-4">
              <h2 className="text-lg font-semibold text-foreground mb-4">{category.name}</h2>
              <Filters category={category} />
              <div className="mt-6 pt-6 border-t">
                  <h3 className="text-lg font-semibold text-foreground mb-4">Filter by Price</h3>
                  <div className="p-2">
                    <Slider
                        defaultValue={[0, maxPrice]}
                        max={maxPrice}
                        step={50}
                        onValueCommit={handlePriceCommit}
                    />
                    <div className="flex justify-between text-sm text-muted-foreground mt-2">
                        <span>₹{priceRange[0]}</span>
                        <span>₹{priceRange[1]}</span>
                    </div>
                  </div>
              </div>
          </aside>
          <main>
              <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
                <h1 className="text-2xl font-bold tracking-tight">
                    Buy {category.name} Online
                </h1>
                <div className="flex items-center gap-2">
                    <Label htmlFor="sort" className="text-sm">Sort by:</Label>
                    <Select value={sortOption} onValueChange={setSortOption}>
                        <SelectTrigger id="sort" className="w-40">
                            <SelectValue placeholder="Sort" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="relevance">Relevance</SelectItem>
                            <SelectItem value="price_asc">Price: Low to High</SelectItem>
                            <SelectItem value="price_desc">Price: High to Low</SelectItem>
                            <SelectItem value="rating">Top Rated</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
              </div>

              <div className="md:hidden mb-6">
                <Accordion type="single" collapsible className="w-full bg-card border rounded-lg">
                    <AccordionItem value="filters">
                        <AccordionTrigger className="px-4">
                            <span className="font-semibold">Filters & Sorting</span>
                        </AccordionTrigger>
                        <AccordionContent className="p-4 grid gap-6">
                             <div>
                                <h3 className="text-base font-semibold text-foreground mb-2">Subcategory</h3>
                                <Filters category={category} />
                             </div>
                             <div>
                                <h3 className="text-base font-semibold text-foreground mb-4">Filter by Price</h3>
                                <Slider
                                    defaultValue={[0, maxPrice]}
                                    max={maxPrice}
                                    step={10}
                                    onValueCommit={handlePriceCommit}
                                />
                                 <div className="flex justify-between text-sm text-muted-foreground mt-2">
                                    <span>₹{priceRange[0]}</span>
                                    <span>₹{priceRange[1]}</span>
                                </div>
                             </div>
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
                  {filteredAndSortedProducts.map((product) => (
                      <ProductCard key={product.id} product={product} />
                  ))}
              </div>
              {filteredAndSortedProducts.length === 0 && (
                <div className="text-center py-16 col-span-full">
                    <p className="text-lg text-muted-foreground">No products found matching your filters.</p>
                </div>
              )}
          </main>
        </div>
      </div>
    </div>
  );
}
