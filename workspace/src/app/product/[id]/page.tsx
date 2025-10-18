// src/app/product/[id]/page.tsx
import ProductClientPage from './product-client';

// 1. Define the specific type for the dynamic route segment
type ProductPageParams = {
  // 'id' corresponds to the folder name '[id]'
  id: string;
};

// 2. Define the PageProps interface to handle the params promise
interface PageProps {
  params: Promise<ProductPageParams>;
}

/**
 * Product Detail Dynamic Page - Server Component
 * This component must be 'async' to correctly handle the 'params' Promise.
 */
export default async function Page({ params }: PageProps) {
  // 3. Await the params promise to get the actual route parameters
  const { id } = await params;

  // The client component will handle all data fetching and rendering based on the id
  return <ProductClientPage productId={id} />;
}
