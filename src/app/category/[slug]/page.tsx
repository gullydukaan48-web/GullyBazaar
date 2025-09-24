

import { notFound } from 'next/navigation';
import { products } from '@/lib/data';
import CategoryClientPage from './category-client-page';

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
