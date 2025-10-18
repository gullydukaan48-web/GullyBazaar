
// src/app/dukaan/[id]/page.tsx

import DukaanClientPage from './dukaan-client';

// 1. Define the specific type for the dynamic route segment
type DukaanPageParams = {
  // 'id' corresponds to the folder name '[id]'
  id: string;
};

// 2. Define the PageProps interface to match Next.js's expectation for dynamic pages
interface PageProps {
  params: Promise<DukaanPageParams>;
}

/**
 * Dukaan Dynamic Page - Server Component
 * This component MUST be 'async' to correctly handle the 'params' Promise.
 */
export default async function Page({ params }: PageProps) {
  // 3. Await the params promise to get the actual route parameters
  const { id } = await params;

  // The client component will handle all data fetching and rendering based on the id
  return <DukaanClientPage dukaanId={id} />;
}
