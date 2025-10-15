
'use client';

import type {Metadata} from 'next';
import './globals.css';
import { cn } from '@/lib/utils';
import { Inter } from 'next/font/google';
import { SettingsProvider } from '@/context/settings-context';
import { AuthProvider, useAuth } from '@/context/auth-context';
import { Toaster } from '@/components/ui/toaster';
import Link from 'next/link';
import { GullyBazaarLogo } from '@/components/ui/gullybazaar-logo';
import { Button } from '@/components/ui/button';
import { ShoppingCart, User, MapPin, ChevronDown, LogOut, Package, Map, CreditCard, HelpCircle, Shield, Search, LayoutDashboard, Loader2, Bell } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuGroup, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import SearchBar from '@/components/search-bar';
import { CartProvider, useCart } from '@/context/cart-context';
import { Badge } from '@/components/ui/badge';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import PublicFooter from '@/components/public-footer';
import { useRouter } from 'next/navigation';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { LocationProvider, useLocation } from '@/context/location-context';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import React, { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useIsMobile } from '@/hooks/use-mobile';


const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

function AuthArea() {
  const { user, logout, isLoading } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  if (isLoading) {
    return <div className="h-10 w-10 bg-muted rounded-full animate-pulse" />
  }

  if (!user) {
    return (
      <Button variant="ghost" asChild>
        <Link href="/login">
            <User className="h-5 w-5 mr-2" />
            <span className="hidden sm:inline">Login</span>
        </Link>
      </Button>
    )
  }

  const isDukaan = user.type === 'dukaan';
  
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
           <DropdownMenuGroup>
              {isDukaan ? (
                <>
                   <DropdownMenuItem asChild>
                    <Link href="/dashboard">
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        <span>Dashboard</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/orders">
                        <ShoppingCart className="mr-2 h-4 w-4" />
                        <span>Orders</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard/products">
                        <Package className="mr-2 h-4 w-4" />
                        <span>Products</span>
                    </Link>
                  </DropdownMenuItem>
                   <DropdownMenuItem asChild>
                    <Link href="/dashboard/settings">
                        <User className="mr-2 h-4 w-4" />
                        <span>Profile Settings</span>
                    </Link>
                  </DropdownMenuItem>
                </>
              ) : (
                <>
                  <DropdownMenuItem asChild>
                      <Link href="/account">
                          <User className="mr-2 h-4 w-4" />
                          <span>My Account</span>
                      </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                      <Link href="/account/orders">
                          <Package className="mr-2 h-4 w-4" />
                          <span>My Orders</span>
                      </Link>
                  </DropdownMenuItem>
                   <DropdownMenuItem asChild>
                      <Link href="/account/notifications" className="justify-between">
                          <span>
                            <Bell className="mr-2 h-4 w-4 inline-block" />
                            Notifications
                          </span>
                          {user.hasUnreadNotifications && <Badge variant="destructive" className="w-2 h-2 p-0"/>}
                      </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                      <Link href="/account/addresses">
                          <Map className="mr-2 h-4 w-4" />
                          <span>Saved Addresses</span>
                      </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                      <Link href="/account/gift-cards">
                          <CreditCard className="mr-2 h-4 w-4" />
                          <span>E-Gift Cards</span>
                      </Link>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            {!isDukaan && (
              <>
                <DropdownMenuGroup>
                    <DropdownMenuItem asChild>
                        <Link href="/account/faq">
                            <HelpCircle className="mr-2 h-4 w-4" />
                            <span>FAQ's</span>
                        </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                        <Link href="/account/privacy">
                            <Shield className="mr-2 h-4 w-4" />
                            <span>Account Privacy</span>
                        </Link>
                    </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
              </>
            )}
          <DropdownMenuItem onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            <span>Log out</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
  );
}

function CartButton() {
    const { cart } = useCart();
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    return (
        <Button variant="default" className="flex items-center gap-2 h-12 relative" asChild>
            <Link href="/cart">
                <ShoppingCart className="h-5 w-5" />
                <span className='hidden md:inline'>My Cart</span>
                {itemCount > 0 && (
                    <Badge variant="destructive" className="absolute -top-2 -right-2 rounded-full px-2">
                        {itemCount}
                    </Badge>
                )}
            </Link>
        </Button>
    )
}

function MobileSearchSheet() {
    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                    <Search className="h-5 w-5" />
                    <span className="sr-only">Search</span>
                </Button>
            </SheetTrigger>
            <SheetContent side="top" className="p-4">
               <SheetHeader>
                 <SheetTitle className="sr-only">Search</SheetTitle>
               </SheetHeader>
               <SearchBar />
            </SheetContent>
        </Sheet>
    )
}

function LocationSelector() {
    const { pincode, setPincode, isServiceable } = useLocation();
    const [inputValue, setInputValue] = React.useState(pincode || '');
    const [error, setError] = React.useState('');
    const { toast } = useToast();
    const [isOpen, setIsOpen] = React.useState(false);

    const handleCheck = () => {
        setError('');
        if (inputValue.length !== 6 || !/^\d+$/.test(inputValue)) {
            setError("Please enter a valid 6-digit pincode.");
            return;
        }

        if (isServiceable(inputValue)) {
            setPincode(inputValue);
            toast({
                title: "Location Updated!",
                description: `We are now showing products available for delivery to ${inputValue}.`
            });
            setIsOpen(false);
        } else {
            setError("Sorry! We do not currently serve this pincode.");
        }
    };

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                 <Button variant="ghost" className="flex items-center gap-2 text-left h-auto">
                    <MapPin className="w-5 h-5 text-primary" />
                    <div className="hidden lg:grid gap-0.5">
                        <p className="font-bold text-sm">{pincode ? "Delivering to" : "Set Your Location"}</p>
                        <p className="text-xs text-muted-foreground">{pincode ? `${pincode}, Hyderabad` : 'Select a Pincode'}</p>
                    </div>
                    <ChevronDown className="w-4 h-4 text-muted-foreground hidden lg:block" />
                    <span className="sr-only lg:hidden">Change Location</span>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80">
                <div className="grid gap-4">
                    <div className="space-y-2">
                        <h4 className="font-medium leading-none">Check Serviceability</h4>
                        <p className="text-sm text-muted-foreground">
                            Enter your pincode to see available products.
                        </p>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="pincode-check">Pincode</Label>
                        <Input id="pincode-check" value={inputValue} onChange={(e) => setInputValue(e.target.value)} placeholder="e.g. 500084" />
                        {error && <p className="text-xs text-destructive">{error}</p>}
                    </div>
                    <Button onClick={handleCheck}>Check</Button>
                </div>
            </PopoverContent>
        </Popover>
    )
}

function MobileLocationHandler() {
  const isMobile = useIsMobile();
  const { setPincode, isServiceable, pincode } = useLocation();
  const [isChecking, setIsChecking] = useState(false);
  const { toast } = useToast();
  const hasRequested = React.useRef(false);
  const [apiKey, setApiKey] = useState<string | null>(null);

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    if (key && key !== 'YOUR_GOOGLE_MAPS_API_KEY_HERE') {
      setApiKey(key);
    }
  }, []);

  useEffect(() => {
    if (isMobile && !pincode && !hasRequested.current && apiKey && navigator.geolocation) {
      hasRequested.current = true;
      setIsChecking(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            const response = await fetch(
              `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${apiKey}`
            );
            const data = await response.json();
            if (data.status === 'OK' && data.results[0]) {
              const postalCodeComponent = data.results[0].address_components.find((c: any) =>
                c.types.includes('postal_code')
              );
              if (postalCodeComponent) {
                const detectedPincode = postalCodeComponent.long_name;
                if (isServiceable(detectedPincode)) {
                  setPincode(detectedPincode);
                  toast({
                    title: "Location Set!",
                    description: `Service is available in your area (${detectedPincode}).`,
                  });
                } else {
                  toast({
                    title: "Area Not Serviceable",
                    description: `Sorry, we don't currently serve your area (${detectedPincode}).`,
                    variant: "destructive",
                  });
                }
              } else {
                toast({ title: "Could not detect pincode.", variant: "destructive" });
              }
            } else {
              console.error("Geocoding API error:", data.error_message || data.status);
              toast({ title: "Could not get location details.", description: data.error_message || 'Please check API key permissions.', variant: "destructive" });
            }
          } catch (error) {
            console.error("Error during reverse geocoding fetch:", error);
            toast({ title: "Could not get location details.", variant: "destructive" });
          } finally {
            setIsChecking(false);
          }
        },
        (error) => {
          setIsChecking(false);
          if (error.code === error.PERMISSION_DENIED) {
            toast({ title: "Location access denied.", description: "You can set your pincode manually." });
          } else {
            toast({ title: "Could not get your location.", variant: "destructive" });
          }
        },
        { timeout: 10000 }
      );
    }
  }, [isMobile, setPincode, isServiceable, toast, pincode, apiKey]);

  if (isMobile && isChecking) {
    return (
      <div className="fixed bottom-4 right-4 z-50 bg-background border rounded-lg shadow-lg p-3 flex items-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin" />
        <p className="text-sm">Checking your location...</p>
      </div>
    );
  }
  return null;
}


function PublicHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-24 items-center justify-between gap-4">
            <Link href="/" className="flex items-center space-x-2 shrink-0 mr-4">
                <GullyBazaarLogo className="h-20" />
            </Link>
            
            <div className="flex-1 hidden md:block">
                 <SearchBar />
            </div>

            <div className="flex items-center justify-end gap-1 sm:gap-2">
                <LocationSelector />
                <MobileSearchSheet />
                <AuthArea />
                <CartButton />
            </div>
        </div>
    </header>
  )
}

function AppProviders({ children }: { children: React.ReactNode }) {
    return (
        <FirebaseClientProvider>
            <AuthProvider>
                <SettingsProvider>
                    <LocationProvider>
                        <CartProvider>
                            {children}
                        </CartProvider>
                    </LocationProvider>
                </SettingsProvider>
            </AuthProvider>
        </FirebaseClientProvider>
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
        <AppProviders>
            <div className="relative flex min-h-screen flex-col">
            <PublicHeader />
            <main className="flex-1">{children}</main>
            <PublicFooter />
            </div>
            <Toaster />
            <MobileLocationHandler />
        </AppProviders>
      </body>
    </html>
  );
}
