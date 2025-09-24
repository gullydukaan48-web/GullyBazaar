
import Link from 'next/link';
import Image from 'next/image';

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
  {
    name: 'Electronics & Gadgets',
    imageUrl: 'https://picsum.photos/seed/electronics-gadgets/200/200',
    hint: 'electronics gadgets',
    subcategories: [
      'Mobiles & Accessories',
      'Headphones & Speakers',
      'Chargers, Cables & Power Banks',
      'Computer Accessories',
    ],
  },
  {
    name: 'Stationery Needs',
    imageUrl: 'https://picsum.photos/seed/stationery/200/200',
    hint: 'stationery supplies',
    subcategories: ['Pens & Pencils', 'Notebooks', 'Art Supplies'],
  },
  {
    name: 'Books',
    imageUrl: 'https://picsum.photos/seed/books/200/200',
    hint: 'books novels',
    subcategories: ['Fiction', 'Non-Fiction', 'Childrens Books'],
  },
  {
    name: 'Toys & Games',
    imageUrl: 'https://picsum.photos/seed/toys/200/200',
    hint: 'toys games',
    subcategories: ['Action Figures', 'Board Games', 'Puzzles'],
  },
  {
    name: 'E-Gift Cards',
    imageUrl: 'https://picsum.photos/seed/giftcard/200/200',
    hint: 'gift card',
    subcategories: ['Holiday', 'Birthday', 'Corporate'],
  },
];

const dailyNeedsSubcategories = [
  "Fruits & Vegetables",
  "Dairy, Bread & Eggs",
  "Rice, Atta & Pulses",
  "Oils, Masalas & Spices",
  "Packaged Foods & Snacks",
  "Beverages & Juices",
];

const slugify = (text: string) => text.toLowerCase().replace(/ & /g, '-').replace(/, /g, '-').replace(/ /g, '-');


export default function HomePage() {
  return (
    <>
      <section className="w-full py-8 md:py-12">
        <div className="container px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-8">
            <aside className="hidden md:block">
              <h2 className="text-lg font-semibold mb-4">Daily Needs & Grocery</h2>
              <nav className="flex flex-col gap-2">
                {dailyNeedsSubcategories.map((sub) => (
                   <Link key={sub} href={`/category/daily-needs-grocery/${slugify(sub)}`} className="text-muted-foreground hover:text-primary transition-colors">
                      {sub}
                   </Link>
                ))}
              </nav>
            </aside>
            <main>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                {categories.map((category) => (
                  <Link key={category.name} href={`/category/${slugify(category.name)}`} className="group block overflow-hidden rounded-lg border bg-card text-card-foreground shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-1">
                    <div className="relative w-full aspect-square">
                        <Image 
                          src={category.imageUrl} 
                          alt={category.name} 
                          fill
                          className="object-cover"
                          data-ai-hint={category.hint}
                        />
                    </div>
                    <div className='p-4'>
                      <h3 className="text-base font-semibold text-foreground group-hover:text-primary mb-2 truncate">{category.name}</h3>
                      <p className='text-xs text-muted-foreground line-clamp-2'>{category.subcategories.join(', ')}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </main>
          </div>
        </div>
      </section>
    </>
  );
}
