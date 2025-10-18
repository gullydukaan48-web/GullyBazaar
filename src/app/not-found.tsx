
import { Suspense } from 'react';
import SearchPage from './search/page';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Frown } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container py-12 text-center">
        <Frown className="mx-auto h-24 w-24 text-muted-foreground" />
        <h1 className="mt-4 text-3xl font-bold tracking-tight">404 - Page Not Found</h1>
        <p className="mt-2 text-lg text-muted-foreground">Sorry, we couldn&apos;t find the page you&apos;re looking for.</p>
        <div className="mt-6 flex justify-center gap-4">
            <Button asChild>
                <Link href="/">Go Back Home</Link>
            </Button>
            <Button variant="outline" asChild>
                <Link href="/contact">Contact Support</Link>
            </Button>
        </div>

        <div className="mt-12">
            <h2 className="text-xl font-semibold">Or try searching for a product:</h2>
            {/* 
              Wrap the component that uses `useSearchParams` in a Suspense boundary.
              This allows the static parts of the 404 page to be rendered while the client part loads.
            */}
            <Suspense fallback={<div className="py-8">Loading search...</div>}>
                <SearchPage />
            </Suspense>
        </div>
    </div>
  );
}
