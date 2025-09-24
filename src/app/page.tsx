
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { products } from '@/lib/data';
import { ProductCard } from '@/components/product-card';
import { Card, CardContent } from '@/components/ui/card';

const categories = [
  { name: 'Vegetables & Fruits', imageUrl: 'https://picsum.photos/seed/veg/200/200', hint: 'vegetables fruits' },
  { name: 'Dairy & Breakfast', imageUrl: 'https://picsum.photos/seed/dairy/200/200', hint: 'milk eggs' },
  { name: 'Munchies', imageUrl: 'https://picsum.photos/seed/munchies/200/200', hint: 'chips snacks' },
  { name: 'Cold Drinks & Juices', imageUrl: 'https://picsum.photos/seed/drinks/200/200', hint: 'soda juice' },
  { name: 'Instant & Frozen Food', imageUrl: 'https://picsum.photos/seed/frozen/200/200', hint: 'frozen meals' },
  { name: 'Tea, Coffee & Health Drinks', imageUrl: 'https://picsum.photos/seed/tea/200/200', hint: 'coffee tea' },
  { name: 'Bakery & Biscuits', imageUrl: 'https://picsum.photos/seed/bakery/200/200', hint: 'bread cookies' },
  { name: 'Sweet Tooth', imageUrl: 'https://picsum.photos/seed/sweets/200/200', hint: 'candy chocolate' },
  { name: 'Atta, Rice & Dal', imageUrl: 'https://picsum.photos/seed/grains/200/200', hint: 'flour rice' },
  { name: 'Dry Fruits, Masala & Oil', imageUrl: 'https://picsum.photos/seed/masala/200/200', hint: 'spices oil' },
  { name: 'Sauces & Spreads', imageUrl: 'https://picsum.photos/seed/sauces/200/200', hint: 'ketchup jam' },
  { name: 'Chicken, Meat & Fish', imageUrl: 'https://picsum.photos/seed/meat/200/200', hint: 'raw meat' },
  { name: 'Paan Corner', imageUrl: 'https://picsum.photos/seed/paan/200/200', hint: 'betel leaves' },
  { name: 'Organic & Premium', imageUrl: 'https://picsum.photos/seed/organic/200/200', hint: 'organic food' },
  { name: 'Baby Care', imageUrl: 'https://picsum.photos/seed/baby/200/200', hint: 'baby products' },
  { name: 'Pharma & Wellness', imageUrl: 'https://picsum.photos/seed/pharma/200/200', hint: 'medicine wellness' },
  { name: 'Cleaning Essentials', imageUrl: 'https://picsum.photos/seed/cleaning/200/200', hint: 'cleaning supplies' },
  { name: 'Home & Office', imageUrl: 'https://picsum.photos/seed/home/200/200', hint: 'home decor' },
  { name: 'Personal Care', imageUrl: 'https://picsum.photos/seed/personal/200/200', hint: 'shampoo soap' },
  { name: 'Pet Care', imageUrl: 'https://picsum.photos/seed/pet/200/200', hint: 'pet food' },
  { name: 'Beauty & Cosmetics', imageUrl: 'https://picsum.photos/seed/beauty/200/200', hint: 'makeup cosmetics' },
  { name: 'Magazines', imageUrl: 'https://picsum.photos/seed/magazines/200/200', hint: 'magazines journals' },
  { name: 'Kitchen & Dining', imageUrl: 'https://picsum.photos/seed/kitchen/200/200', hint: 'kitchen utensils' },
  { name: 'Fashion & Accessories', imageUrl: 'https://picsum.photos/seed/fashion/200/200', hint: 'clothing accessories' },
  { name: 'Electronics & Electricals', imageUrl: 'https://picsum.photos/seed/electronics/200/200', hint: 'gadgets electronics' },
  { name: 'Stationery Needs', imageUrl: 'https://picsum.photos/seed/stationery/200/200', hint: 'pens notebooks' },
  { name: 'Books', imageUrl: 'https://picsum.photos/seed/books/200/200', hint: 'books reading' },
  { name: 'Toys & Games', imageUrl: 'https://picsum.photos/seed/toys/200/200', hint: 'toys games' },
  { name: 'Print Store', imageUrl: 'https://picsum.photos/seed/print/200/200', hint: 'printing services' },
  { name: 'E-Gift Cards', imageUrl: 'https://picsum.photos/seed/giftcard/200/200', hint: 'gift cards' },
];

const slugify = (text: string) => text.toLowerCase().replace(/ & /g, '-').replace(/, /g, '-').replace(/ /g, '-');


export default function HomePage() {
  const featuredProducts = products.slice(0, 4);

  return (
    <>
        <section className="w-full py-12 md:py-24 lg:py-32 bg-primary/10">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">
                    Exquisite Ethnic Wear, Delivered Fast
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    Discover the finest collection from Ria Boutique, right at your fingertips.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg">
                    <Link href="/products">
                      Shop Now
                    </Link>
                  </Button>
                </div>
              </div>
               <Image
                alt="Hero"
                className="mx-auto aspect-square overflow-hidden rounded-xl object-cover sm:w-full lg:order-last"
                height="550"
                src="https://images.unsplash.com/photo-16171922242453-8005b5302466?q=80&w=1287&auto=format&fit=crop"
                width="550"
                data-ai-hint="woman ethnic wear"
              />
            </div>
          </div>
        </section>

        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
             <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl text-center mb-12">
              Shop by Category
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4 md:gap-6">
              {categories.map((category) => (
                <Link key={category.name} href={`/category/${slugify(category.name)}`} className="group flex flex-col items-center gap-2 text-center">
                  <div className="relative w-full aspect-square overflow-hidden rounded-lg transition-all duration-200 group-hover:shadow-md group-hover:-translate-y-1">
                      <Image 
                        src={category.imageUrl} 
                        alt={category.name} 
                        fill
                        className="object-cover"
                        data-ai-hint={category.hint}
                      />
                  </div>
                  <span className="text-center font-medium text-sm text-foreground group-hover:text-primary">
                    {category.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="w-full py-12 md:py-24 lg:py-32 bg-muted/20">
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
