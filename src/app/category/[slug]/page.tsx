

'use client';

import { notFound, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ProductCard } from '@/components/product-card';
import { products } from '@/lib/data';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';

// NOTE: In a real app, you'd fetch this from a CMS or database.
const categoriesData = [
  { 
    name: 'Daily Needs & Grocery',
    slug: 'daily-needs-grocery',
    subcategories: [
      "Fruits & Vegetables",
      "Dairy, Bread & Eggs",
      "Rice, Atta & Pulses",
      "Oils, Masalas & Spices",
      "Packaged Foods & Snacks",
      "Beverages & Juices",
    ]
  },
  { 
    name: 'Home & Essentials',
    slug: 'home-essentials',
    subcategories: [
        "Cleaning & Household Supplies",
        "Kitchenware & Utensils",
        "Plasticware & Containers",
        "Electricals & Bulbs",
        "Stationery & Office Supplies",
        "Hardware & Tools",
    ]
  },
  { 
    name: 'Fashion & Lifestyle',
    slug: 'fashion-lifestyle',
    subcategories: [
        "Men’s Wear (Shirts, T-Shirts, Trousers, Ethnic)",
        "Women’s Wear (Sarees, Kurtis, Western, Dresses)",
        "Kids Wear",
        "Footwear",
        "Bags & Accessories",
        "Jewelry & Imitation",
    ]
  },
  { 
    name: 'Beauty & Personal Care',
    slug: 'beauty-personal-care',
    subcategories: [
        "Skincare & Haircare",
        "Makeup & Cosmetics",
        "Fragrances & Deodorants",
        "Personal Hygiene",
    ]
  },
  { 
    name: 'Food & Beverages',
    slug: 'food-beverages',
    subcategories: [
        "Local Restaurants / Tiffin Centers",
        "Sweets & Bakery",
        "Street Food & Snacks",
        "Juices, Tea & Coffee",
    ]
  },
  { 
    name: 'Health & Wellness',
    slug: 'health-wellness',
    subcategories: [
        "Medicines & OTC",
        "Health Drinks & Supplements",
        "Fitness Equipment",
        "First Aid & Essentials",
    ]
  },
  { 
    name: 'Kids & Baby Care',
    slug: 'kids-baby-care',
    subcategories: [
        "Baby Food & Formula",
        "Diapers & Wipes",
        "Toys & Games",
        "School Supplies",
    ]
  },
  { 
    name: 'Gifting & Occasions',
    slug: 'gifting-occasions',
    subcategories: [
        "Flowers & Bouquets",
        "Gift Packs & Hampers",
        "Puja Items & Decor",
        "Seasonal Festival Specials",
    ]
  },
  { 
    name: 'Home & Living',
    slug: 'home-living',
    subcategories: [
        "Furnishings (Bedsheets, Towels, Curtains)",
        "Decor & Craft",
        "Lighting & Lamps",
        "Small Appliances",
    ]
  },
  { 
    name: 'Pet Supplies',
    slug: 'pet-supplies',
    subcategories: [
        "Pet Food",
        "Pet Accessories & Toys",
        "Grooming Products",
    ]
  },
  {
    name: 'Electronics & Gadgets',
    slug: 'electronics-gadgets',
    subcategories: [
      'Mobiles & Accessories',
      'Headphones & Speakers',
      'Chargers, Cables & Power Banks',
      'Computer Accessories',
    ],
  },
  {
    name: 'Stationery Needs',
    slug: 'stationery-needs',
    subcategories: ['Pens & Pencils', 'Notebooks', 'Art Supplies'],
  },
  {
    name: 'Books',
    slug: 'books',
    subcategories: ['Fiction', 'Non-Fiction', 'Childrens Books'],
  },
  {
    name: 'Toys & Games',
    slug: 'toys-games',
    subcategories: ['Action Figures', 'Board Games', 'Puzzles'],
  },
  {
    name: 'E-Gift Cards',
    slug: 'e-gift-cards',
    subcategories: ['Holiday', 'Birthday', 'Corporate'],
  },
];

const slugify = (text: string) => text.toLowerCase().replace(/ & /g, '-').replace(/, /g, '-').replace(/ /g, '-');


export default function CategoryPage({ params }: { params: { slug: string } }) {
  const category = categoriesData.find(c => c.slug === params.slug);
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const selectedSubcategory = searchParams.get('subcategory');

  if (!category) {
    notFound();
  }
  
  // NOTE: This is mock filtering. In a real app, you'd fetch products based on category/subcategory.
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
