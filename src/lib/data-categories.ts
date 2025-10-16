
export const categories = [
    { 
      name: 'Daily Needs & Grocery', 
      slug: 'daily-needs-grocery',
      imageUrl: 'https://images.unsplash.com/photo-1542838132-92c53300491e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxncm9jZXJpZXN8ZW58MHx8fHwxNzU4NzM3ODg5fDA&ixlib=rb-4.1.0&q=80&w=1080', 
      hint: 'grocery basket',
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
      imageUrl: 'https://images.unsplash.com/photo-1583947215259-38e34be8751f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxjbGVhbmluZyUyMHN1cHBsaWVzfGVufDB8fHx8MTc1ODczNzk0Nnww&ixlib=rb-4.1.0&q=80&w=1080', 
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
      slug: 'fashion-lifestyle',
      imageUrl: 'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxmYXNoaW9uJTIwY2xvdGhpbmd8ZW58MHx8fHwxNzU4NzM3OTQ2fDA&ixlib=rb-4.1.0&q=80&w=1080', 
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
      slug: 'beauty-personal-care',
      imageUrl: 'https://images.unsplash.com/photo-1590439471364-192aa70c0b53?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxiZWF1dHklMjBwcm9kdWN0c3xlbnwwfHx8fDE3NTg3Mzc5NDZ8MA&ixlib=rb-4.1.0&q=80&w=1080', 
      hint: 'beauty products',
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
      imageUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxmb29kJTIwZGlzaGVzfGVufDB8fHx8MTc1ODczNzk0Nnww&ixlib=rb-4.1.0&q=80&w=1080', 
      hint: 'food dishes',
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
      imageUrl: 'https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxoZWFsdGhjYXJlfGVufDB8fHx8MTc1ODczNzk0Nnww&ixlib=rb-4.1.0&q=80&w=1080', 
      hint: 'healthcare',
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
      imageUrl: 'https://images.unsplash.com/photo-1546015720-6928a51a1e67?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxiYWJ5JTIwcHJvZHVjdHN8ZW58MHx8fHwxNzU4NzM3OTQ2fDA&ixlib=rb-4.1.0&q=80&w=1080', 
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
      slug: 'gifting-occasions',
      imageUrl: 'https://images.unsplash.com/photo-1513201099705-4ff8d2d93635?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxnaWZ0JTIwYm94ZXN8ZW58MHx8fHwxNzU4NzM3OTQ2fDA&ixlib=rb-4.1.0&q=80&w=1080', 
      hint: 'gift boxes',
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
      imageUrl: 'https://images.unsplash.com/photo-1556020685-ae41abfc9365?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxob21lJTIwZGVjb3J8ZW58MHx8fHwxNzU4NzM3OTQ2fDA&ixlib=rb-4.1.0&q=80&w=1080', 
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
      slug: 'pet-supplies',
      imageUrl: 'https://images.unsplash.com/photo-1533743983669-94fa5c4338ec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxwZXQlMjBmb29kJTIwYW5kJTIwYWNjZXNzb3JpZXN8ZW58MHx8fHwxNzU4NzM3OTQ2fDA&ixlib=rb-4.1.0&q=80&w=1080', 
      hint: 'pet supplies',
      subcategories: [
          "Pet Food",
          "Pet Accessories & Toys",
          "Grooming Products",
      ]
    },
    {
      name: 'Electronics & Gadgets',
      slug: 'electronics-gadgets',
      imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxlbGVjdHJvbmljcyUyMGdhZGdldHN8ZW58MHx8fHwxNzU4NzM3OTQ2fDA&ixlib=rb-4.1.0&q=80&w=1080',
      hint: 'tech gadgets',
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
      imageUrl: 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxzdGF0aW9uZXJ5fGVufDB8fHx8MTc1ODczNzk0Nnww&ixlib=rb-4.1.0&q=80&w=1080',
      hint: 'stationery',
      subcategories: ['Pens & Pencils', 'Notebooks', 'Art Supplies'],
    },
    {
      name: 'Books',
      slug: 'books',
      imageUrl: 'https://images.unsplash.com/photo-1550399105-c4db5fb85c18?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxib29rc3xlbnwwfHx8fDE3NTg3Mzc5NDZ8MA&ixlib=rb-4.1.0&q=80&w=1080',
      hint: 'bookshelf',
      subcategories: ['Fiction', 'Non-Fiction', 'Childrens Books'],
    },
    {
      name: 'Toys & Games',
      slug: 'toys-games',
      imageUrl: 'https://images.unsplash.com/photo-1550355191-aa8a84c4839b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHx0b3lzfGVufDB8fHx8MTc1ODczNzk0Nnww&ixlib=rb-4.1.0&q=80&w=1080',
      hint: 'kids toys',
      subcategories: ['Action Figures', 'Board Games', 'Puzzles'],
    },
    {
      name: 'E-Gift Cards',
      slug: 'e-gift-cards',
      imageUrl: 'https://images.unsplash.com/photo-1561823150-51a829a39a48?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxnaWZ0JTIwY2FyZHN8ZW58MHx8fHwxNzU4NzM3OTQ2fDA&ixlib=rb-4.1.0&q=80&w=1080',
      hint: 'gift voucher',
      subcategories: ['Holiday', 'Birthday', 'Corporate'],
    },
  ];
