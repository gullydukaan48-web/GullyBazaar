
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { products } from '@/lib/data';
import { ProductCard } from '@/components/product-card';
import { Card, CardContent } from '@/components/ui/card';

const categories = [
  'Vegetables & Fruits',
  'Dairy & Breakfast',
  'Munchies',
  'Cold Drinks & Juices',
  'Instant & Frozen Food',
  'Tea, Coffee & Health Drinks',
  'Bakery & Biscuits',
  'Sweet Tooth',
  'Atta, Rice & Dal',
  'Dry Fruits, Masala & Oil',
  'Sauces & Spreads',
  'Chicken, Meat & Fish',
  'Paan Corner',
  'Organic & Premium',
  'Baby Care',
  'Pharma & Wellness',
  'Cleaning Essentials',
  'Home & Office',
  'Personal Care',
  'Pet Care',
  'Beauty & Cosmetics',
  'Magazines',
  'Kitchen & Dining',
  'Fashion & Accessories',
  'Electronics & Electricals',
  'Stationery Needs',
  'Books',
  'Toys & Games',
  'Print Store',
  'E-Gift Cards',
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
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6">
              {categories.map((category) => (
                <Link key={category} href={`/category/${slugify(category)}`} className="group">
                  <Card className="h-full overflow-hidden transition-all duration-200 hover:shadow-md hover:-translate-y-1">
                    <CardContent className="p-4 flex items-center justify-center">
                      <span className="text-center font-medium text-sm text-foreground group-hover:text-primary">
                        {category}
                      </span>
                    </CardContent>
                  </Card>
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
