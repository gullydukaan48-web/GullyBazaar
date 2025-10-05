'use client';

import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { Settings } from '@/context/settings-context';
import { Loader2 } from 'lucide-react';
import DukaanProfile from '@/components/dashboard/dukaan-profile';
import { useAuth } from '@/context/auth-context';

export default function DukaanProfilePage({ params }: { params: { id: string } }) {
  const { firestore } = useFirebase();
  const { user } = useAuth();

  const docRef = useMemoFirebase(() => firestore ? doc(firestore, 'users', params.id) : null, [firestore, params.id]);
  const { data: dukaanSettings, isLoading } = useDoc<Settings>(docRef);

  if (isLoading || !dukaanSettings) {
    return (
        <div className="container py-12 text-center">
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
            <p className="mt-4 text-lg text-muted-foreground">Loading Dukaan Profile...</p>
        </div>
    )
  }

  const isOwner = user?.id === params.id;

  return (
    <div className="p-4 md:p-8">
      <DukaanProfile settings={dukaanSettings} isOwner={isOwner} />
    </div>
  );
}
