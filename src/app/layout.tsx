
import type {Metadata} from 'next';
import './globals.css';
import { cn } from '@/lib/utils';
import { Inter } from 'next/font/google';
import { SettingsProvider } from '@/context/settings-context';
import Link from 'next/link';
import { GullyDukaanLogo } from '@/components/ui/gullydukaan-logo';
import { Button } from '@/components/ui/button';
import { ShoppingCart, User } from 'lucide-react';
import { Toaster } from '@/components/ui/toaster';

export const metadata: Metadata = {
  title: 'GullyDukaan',
  description: 'Your neighborhood store, online.',
};

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

function PublicHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
            <Link href="/" className="mr-6 flex items-center space-x-2">
                <GullyDukaanLogo className="h-8 w-auto text-primary" />
            </Link>
            <nav className="flex items-center gap-6 text-sm font-medium">
              <Link href="/products" className="transition-colors hover:text-foreground/80 text-foreground/60">Products</Link>
              <Link href="/about" className="transition-colors hover:text-foreground/80 text-foreground/60">About</Link>
              <Link href="/contact" className="transition-colors hover:text-foreground/80 text-foreground/60">Contact</Link>
            </nav>
            <div className="flex flex-1 items-center justify-end gap-2">
                <Button variant="ghost" size="icon">
                    <ShoppingCart className="h-5 w-5" />
                    <span className="sr-only">Cart</span>
                </Button>
                <Button variant="ghost" size="icon" asChild>
                    <Link href="/dashboard">
                        <User className="h-5 w-5" />
                        <span className="sr-only">Vendor Dashboard</span>
                    </Link>
                </Button>
            </div>
        </div>
    </header>
  )
}

function PublicFooter() {
  return (
    <footer className="flex items-center justify-center w-full h-16 border-t">
      <p className="text-muted-foreground text-sm">&copy; 2024 GullyDukaan. All rights reserved.</p>
    </footer>
  )
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Check if the current route is part of the dashboard
  // This is a simplified check; a more robust solution might use route groups
  const isDashboardLayout = (children as any)?.props?.childProp?.segment === '(dashboard)';

  if (isDashboardLayout) {
    return (
      <html lang="en" suppressHydrationWarning>
        <head>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
        </head>
        <body className={cn("font-body antialiased min-h-screen bg-background", inter.variable)}>
            <SettingsProvider>
              {children}
            </SettingsProvider>
        </body>
      </html>
    );
  }

  // Render the public layout for all other pages
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className={cn("font-body antialiased min-h-screen bg-background", inter.variable)}>
          <SettingsProvider>
             <div className="flex flex-col min-h-screen">
                <PublicHeader />
                <main className="flex-1">{children}</main>
                <PublicFooter />
              </div>
              <Toaster />
          </SettingsProvider>
      </body>
    </html>
  );
}
