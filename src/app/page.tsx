
import Link from 'next/link';
import Image from 'next/image';
import { categories } from '@/lib/data-categories';
import { products } from '@/lib/data';
import { ProductCard } from '@/components/product-card';
import { Button } from '@/components/ui/button';

const slugify = (text: string) => text.toLowerCase().replace(/ & /g, '-').replace(/, /g, '-').replace(/ /g, '-');


export default function HomePage() {
  const trendingProducts = products.slice(0, 5);

  return (
    <>
      <section className="w-full py-12 md:py-24 bg-muted/20">
         <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">
                    Everything you need, delivered in minutes.
                  </h1>
                  <p className="max-w-[800px] text-muted-foreground md:text-xl">
                    From groceries to gadgets, get it all from your local Dukaan, faster than ever through GullyDukaan.
                  </p>
                  <p className="max-w-[600px] text-primary font-semibold md:text-lg pt-4">
                    By shopping with us, you're not just getting quick deliveries—you're supporting the local businesses that are the heart of your community. Join us in strengthening our neighborhoods, one order at a time.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row pt-4">
                  <Button asChild size="lg">
                    <Link href="#categories">
                      Shop by Category
                    </Link>
                  </Button>
                </div>
              </div>
          </div>
      </section>

      <section id="categories" className="w-full py-8 md:py-12">
        <div className="container px-4 md:px-6">
           <h2 className="text-2xl font-bold tracking-tighter sm:text-3xl md:text-4xl text-center mb-8">Shop by Category</h2>
           <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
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
        </div>
      </section>
      
       <section className="w-full py-8 md:py-12 bg-muted/20">
        <div className="container px-4 md:px-6">
           <h2 className="text-2xl font-bold tracking-tighter sm:text-3xl md:text-4xl text-center mb-8">Trending Products</h2>
           <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
              {trendingProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
           </div>
        </div>
      </section>
    </>
  );
}
