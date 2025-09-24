
import Link from 'next/link';
import Image from 'next/image';
import { categories } from '@/lib/data-categories';

const slugify = (text: string) => text.toLowerCase().replace(/ & /g, '-').replace(/, /g, '-').replace(/ /g, '-');


export default function HomePage() {
  return (
    <>
      <section className="w-full py-8 md:py-12">
        <div className="container px-4 md:px-6">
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
    </>
  );
}
