// src/app/dukaan/[id]/page.tsx

import DukaanClientPage from './dukaan-client';

interface PageProps {
  // params is an object containing the dynamic route segments
  params: {
    id: string; // matches the folder name [id]
  };
}

// 1. Mark the component as 'async'
export default async function Page({ params }: PagePageProps) {
  // 2. Access the slug/id directly
  const { id } = params;

  // The client component will handle fetching and rendering
  return <DukaanClientPage dukaanId={id} />;
}