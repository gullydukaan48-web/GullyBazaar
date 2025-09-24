
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { products } from '@/lib/data';
import { ProductCard } from '@/components/product-card';

const categories = [
  { 
    name: 'Daily Needs & Grocery', 
    imageUrl: 'https://picsum.photos/seed/grocery/200/200', 
    hint: 'vegetables grocery',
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
    imageUrl: 'https://picsum.photos/seed/home-essentials/200/200', 
    hint: 'cleaning supplies',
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
    imageUrl: 'https://picsum.photos/seed/fashion-lifestyle/200/200', 
    hint: 'fashion clothing',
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
    imageUrl: 'https://picsum.photos/seed/beauty-personal/200/200', 
    hint: 'cosmetics skincare',
    subcategories: [
        "Skincare & Haircare",
        "Makeup & Cosmetics",
        "Fragrances & Deodorants",
        "Personal Hygiene",
    ]
  },
  { 
    name: 'Food & Beverages', 
    imageUrl: 'https://picsum.photos/seed/food-beverages/200/200', 
    hint: 'restaurant food',
    subcategories: [
        "Local Restaurants / Tiffin Centers",
        "Sweets & Bakery",
        "Street Food & Snacks",
        "Juices, Tea & Coffee",
    ]
  },
  { 
    name: 'Health & Wellness', 
    imageUrl: 'https://picsum.photos/seed/health-wellness/200/200', 
    hint: 'medicine pharmacy',
    subcategories: [
        "Medicines & OTC",
        "Health Drinks & Supplements",
        "Fitness Equipment",
        "First Aid & Essentials",
    ]
  },
  { 
    name: 'Kids & Baby Care', 
    imageUrl: 'https://picsum.photos/seed/baby-care/200/200', 
    hint: 'baby products',
    subcategories: [
        "Baby Food & Formula",
        "Diapers & Wipes",
        "Toys & Games",
        "School Supplies",
    ]
  },
  { 
    name: 'Electronics & Gadgets', 
    imageUrl: 'https://picsum.photos/seed/electronics-gadgets/200/200', 
    hint: 'electronics gadgets',
    subcategories: [
        "Mobiles & Accessories",
        "Headphones & Speakers",
        "Chargers, Cables & Power Banks",
        "Computer Accessories",
    ]
  },
  { 
    name: 'Gifting & Occasions', 
    imageUrl: 'https://picsum.photos/seed/gifting/200/200', 
    hint: 'gift box',
    subcategories: [
        "Flowers & Bouquets",
        "Gift Packs & Hampers",
        "Puja Items & Decor",
        "Seasonal Festival Specials",
    ]
  },
  { 
    name: 'Home & Living', 
    imageUrl: 'https://picsum.photos/seed/home-living/200/200', 
    hint: 'home decor',
    subcategories: [
        "Furnishings (Bedsheets, Towels, Curtains)",
        "Decor & Craft",
        "Lighting & Lamps",
        "Small Appliances",
    ]
  },
  { 
    name: 'Pet Supplies', 
    imageUrl: 'https://picsum.photos/seed/pet-supplies/200/200', 
    hint: 'pet food',
    subcategories: [
        "Pet Food",
        "Pet Accessories & Toys",
        "Grooming Products",
    ]
  },
];

const slugify = (text: string) => text.toLowerCase().replace(/ & /g, '-').replace(/, /g, '-').replace(/ /g, '-');


export default function HomePage() {
  const featuredProducts = products.slice(0, 4);
  const topCategories = categories.slice(0, 8); // Show top 8 categories

  return (
    <>
        <section className="w-full py-8 md:py-12">
          <div className="container px-4 md:px-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4 md:gap-6">
              {topCategories.map((category) => (
                <Link key={category.name} href={`/category/${slugify(category.name)}`} className="group block overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-1">
                  <div className='p-4'>
                    <h3 className="text-base font-semibold text-foreground group-hover:text-primary mb-2 truncate">{category.name}</h3>
                    <p className='text-xs text-muted-foreground line-clamp-2'>{category.subcategories.join(', ')}</p>
                  </div>
                  <div className="relative w-full aspect-square">
                      <Image 
                        src={category.imageUrl} 
                        alt={category.name} 
                        fill
                        className="object-cover"
                        data-ai-hint={category.hint}
                      />
                  </div>
                </Link>
              ))}
            </div>
            <div className="mt-8 text-center">
                <Button variant="outline">See All Categories</Button>
            </div>
          </div>
        </section>

        <section className="w-full py-12 md:py-16 lg:py-20 bg-muted/20">
          <div className="container px-4 md:px-6">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl text-center mb-12">
              Featured Products
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
             <div className="flex justify-center mt-12">
                <Button variant="outline" asChild>
                    <Link href="/products">View All Products</Link>
                </Button>
            </div>
          </div>
        </section>
    </>
  );
}
