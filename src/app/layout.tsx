
'use client';

import type {Metadata} from 'next';
import './globals.css';
import { cn } from '@/lib/utils';
import { Inter } from 'next/font/google';
import { SettingsProvider } from '@/context/settings-context';
import { AuthProvider, useAuth } from '@/context/auth-context';
import { Toaster } from '@/components/ui/toaster';
import Link from 'next/link';
import { GullyDukaanLogo } from '@/components/ui/gullydukaan-logo';
import { Button } from '@/components/ui/button';
import { ShoppingCart, User, Search, MapPin, ChevronDown, LogOut } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';


const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

function AuthArea() {
  const { user, logout } = useAuth();

  if (!user) {
    return (
      <Button variant="ghost" className="hidden lg:flex" asChild>
        <Link href="/login">
            <User className="h-5 w-5 mr-2" />
            Login
        </Link>
      </Button>
    )
  }
  
  return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="relative h-10 w-10 rounded-full">
            <Avatar className="h-10 w-10">
              <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56" align="end" forceMount>
          <DropdownMenuLabel className="font-normal">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-medium leading-none">{user.name}</p>
              <p className="text-xs leading-none text-muted-foreground">
                {user.email}
              </p>
            </div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={logout}>
            <LogOut className="mr-2 h-4 w-4" />
            <span>Log out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
  );
}

function PublicHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-20 items-center gap-6">
            {/* 1. Logo */}
            <Link href="/" className="flex items-center space-x-2 shrink-0">
                <GullyDukaanLogo className="h-10 w-auto text-primary" />
            </Link>
            
            {/* 2. Location */}
            <Button variant="ghost" className="hidden md:flex items-center gap-2 text-left h-auto">
                <MapPin className="w-5 h-5 text-primary" />
                <div className="grid gap-0.5">
                    <p className="font-bold text-base">Delivering to</p>
                    <p className="text-xs text-muted-foreground">123 Fashion Street, Bangalore...</p>
                </div>
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
            </Button>


            {/* 3. Search Bar */}
            <div className="flex-1 hidden sm:block">
                 <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input placeholder="Search for products..." className="w-full pl-10 h-12 text-base" />
                </div>
            </div>

            <div className="flex items-center justify-end gap-2">
                {/* 4. Login */}
                <AuthArea />
                
                {/* 5. Cart */}
                <Button variant="default" className="flex items-center gap-2 h-12" asChild>
                     <Link href="/cart">
                        <ShoppingCart className="h-5 w-5" />
                        <span className='hidden md:inline'>My Cart</span>
                    </Link>
                </Button>
            </div>
        </div>
    </header>
  )
}

function PublicFooter() {
  return (
    <footer className="border-t bg-card">
      <div className="container py-12 grid grid-cols-1 md:grid-cols-3 gap-8 place-items-center">
        <div />
        <div className="grid grid-cols-2 gap-8">
            <div className="grid gap-4">
              <h3 className="font-bold text-lg">For Dukaan</h3>
              <ul className="grid gap-2 text-muted-foreground">
                <li><Link href="#" className="hover:text-primary">Partner With Us</Link></li>
                <li><Link href="#" className="hover:text-primary">Apps For You</Link></li>
              </ul>
            </div>
            <div className="grid gap-4">
              <h3 className="font-bold text-lg">For Delivery Partners</h3>
              <ul className="grid gap-2 text-muted-foreground">
                <li><Link href="#" className="hover:text-primary">Partner With Us</Link></li>
                <li><Link href="#" className="hover:text-primary">Apps For You</Link></li>
              </ul>
            </div>
        </div>
        <div />
      </div>
      <div className="bg-muted/50">
        <div className="container flex flex-col items-center justify-center gap-4 py-6 md:h-24 md:flex-row md:py-0">
            <p className="text-center text-sm leading-loose text-muted-foreground">&copy; 2024 GullyDukaan. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    <html lang="en" suppressHydrationWarning>
       <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className={cn("min-h-screen bg-background font-sans antialiased", inter.variable)}>
        <AuthProvider>
          <SettingsProvider>
            <div className="relative flex min-h-screen flex-col">
              <PublicHeader />
              <main className="flex-1">{children}</main>
              <PublicFooter />
            </div>
            <Toaster />
          </SettingsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
