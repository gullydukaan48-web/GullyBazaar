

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
      <section className="w-full py-8 md:py-12 bg-muted/20">
         <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none">
                    Everything you need, delivered in minutes.
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    From groceries to gadgets, get it all from your local GullyDukaan, faster than ever.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg">
                    <Link href="#categories">
                      Shop by Category
                    </Link>
                  </Button>
                </div>
              </div>
               <Image
                alt="Hero"
                className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full lg:order-last lg:aspect-square"
                height="550"
                src="https://picsum.photos/seed/hero-image/1200/800"
                width="550"
                data-ai-hint="grocery delivery"
              />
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
