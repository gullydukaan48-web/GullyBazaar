'use client';

import Link from 'next/link';

export default function ProductsPage() {
  return (
    <div className="container py-12">
      <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl text-center mb-12 capitalize">
        All Products
      </h1>
      <div className="text-center py-16">
        <p className="text-lg text-muted-foreground">This page is a placeholder.</p>
        <p className="text-sm text-muted-foreground mt-2">In a real application, a list of all products would be displayed here.</p>
        <Link href="/" className="mt-4 inline-block text-primary hover:underline">
          &larr; Back to Home
        </Link>
      </div>
    </div>
  );
}
