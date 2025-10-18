
import { Suspense } from 'react';
import SearchBarClient from './search-bar-client';
import { Skeleton } from './ui/skeleton';

export default function SearchBar() {
  return (
    <Suspense fallback={<Skeleton className="w-full h-12" />}>
      <SearchBarClient />
    </Suspense>
  );
}
