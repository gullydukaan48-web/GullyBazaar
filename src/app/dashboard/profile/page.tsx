
'use client';

import { useAuth } from '@/context/auth-context';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { Settings } from '@/context/settings-context';
import { Loader2 } from 'lucide-react';
import DukaanProfile from '@/components/dashboard/dukaan-profile';

export default function ProfilePage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { firestore } = useFirebase();

  const docRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.id);
  }, [firestore, user]);
  
  const { data: dukaanSettings, isLoading: isSettingsLoading } = useDoc<Settings>(docRef);

  if (isAuthLoading || isSettingsLoading || !dukaanSettings) {
    return (
        <div className="container py-12 text-center">
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
            <p className="mt-4 text-lg text-muted-foreground">Loading Your Profile...</p>
        </div>
    )
  }

  return (
    <DukaanProfile settings={dukaanSettings} isOwner={true} />
  );
}
