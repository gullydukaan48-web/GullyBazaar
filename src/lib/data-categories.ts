
export const categories = [
    { 
      name: 'Daily Needs & Grocery', 
      slug: 'daily-needs-grocery',
      imageUrl: 'https://i.postimg.cc/sQjX64G5/d.jpg',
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
      imageUrl: 'https://images.unsplash.com/photo-1583947215259-38e34be8751f?q=80&w=1080&auto=format&fit=crop',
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
      imageUrl: 'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?q=80&w=1080&auto=format&fit=crop', 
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
      imageUrl: 'https://images.unsplash.com/photo-1590439471364-192aa70c0b53?q=80&w=1080&auto=format&fit=crop', 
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
      imageUrl: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=1080&auto=format&fit=crop', 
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
      imageUrl: 'https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?q=80&w=1080&auto=format&fit=crop', 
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
      imageUrl: 'https://images.unsplash.com/photo-1525999147711-835474620964?q=80&w=1080&auto=format&fit=crop',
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
      imageUrl: 'https://images.unsplash.com/photo-1513201099705-49cb2c6b2678?q=80&w=1080&auto=format&fit=crop',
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
      imageUrl: 'https://images.unsplash.com/photo-1556020685-ae41abfc9365?q=80&w=1080&auto=format&fit=crop', 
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
      imageUrl: 'https://images.unsplash.com/photo-1533743983669-94fa5c4338ec?q=80&w=1080&auto=format&fit=crop', 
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
      imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1080&auto=format&fit=crop',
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
      imageUrl: 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?q=80&w=1080&auto=format&fit=crop',
      hint: 'stationery',
      subcategories: ['Pens & Pencils', 'Notebooks', 'Art Supplies'],
    },
    {
      name: 'Books',
      slug: 'books',
      imageUrl: 'https://images.unsplash.com/photo-1550399105-c4db5fb85c18?q=80&w=1080&auto=format&fit=crop',
      hint: 'bookshelf',
      subcategories: ['Fiction', 'Non-Fiction', 'Childrens Books'],
    },
    {
      name: 'Toys & Games',
      slug: 'toys-games',
      imageUrl: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?q=80&w=1080&auto=format&fit=crop',
      hint: 'kids toys',
      subcategories: ['Action Figures', 'Board Games', 'Puzzles'],
    },
    {
      name: 'E-Gift Cards',
      slug: 'e-gift-cards',
      imageUrl: 'https://images.unsplash.com/photo-1560624042-de654b423f83?q=80&w=1080&auto=format&fit=crop',
      hint: 'gift voucher',
      subcategories: ['Holiday', 'Birthday', 'Corporate'],
    },
  ];

