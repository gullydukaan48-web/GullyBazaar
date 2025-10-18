
// src/app/login/page.tsx
import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import LoginClientPage from './login-client';

export default function LoginPageContainer() {
  return (
    <Suspense fallback={
      <div className="w-full min-h-screen flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    }>
      <LoginClientPage />
    </Suspense>
  );
}
