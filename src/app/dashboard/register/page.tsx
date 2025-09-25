
'use client';

import React from 'react';
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardFooter,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { GullyDukaanLogo } from '@/components/ui/gullydukaan-logo';
import { useSettings } from '@/context/settings-context';
import Link from 'next/link';
import { useAuth } from '@/context/auth-context';
import { Eye, EyeOff } from 'lucide-react';
import type { User, Settings } from '@/lib/types';

export default function DukaanRegisterPage() {
  const [ownerName, setOwnerName] = React.useState('');
  const [storeName, setStoreName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  
  const { toast } = useToast();
  const router = useRouter();
  const { setSettings } = useSettings();
  const { login } = useAuth();

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    
    // This is a mock registration. A real app would have a backend call here.
    // We create both the settings and the user object, then log in.

    const newSettings: Settings = {
      ...{
        storeTagline: "",
        storeDescription: "",
        storeAddress: "",
        instagramUrl: "",
        facebookUrl: "",
        twitterUrl: "",
        websiteUrl: "",
        routeWebsiteOrders: false,
        acceptOrders: true,
        codPayments: true,
        deliveryRadius: 10,
        deliveryFee: 50,
        avatar: null,
      }, // Start with default empty settings
      ownerName,
      storeName,
      ownerEmail: email,
      ownerPhone: phone,
    };
    
    // Save settings to local storage, which is the source of truth
    localStorage.setItem('app-settings', JSON.stringify(newSettings));
    setSettings(newSettings);

    const dukaanUser: User = {
        id: `duk_${email}`,
        name: ownerName,
        email: email,
        type: 'dukaan',
        addresses: [],
        orders: [],
    };
    
    // Also save the user session immediately upon registration.
    localStorage.setItem('gullydukaan-user', JSON.stringify(dukaanUser));

    // Now call login, which will pick up the newly created user session
    // This ensures the user is logged in right after registering.
    try {
      login(email, password, 'dukaan');
      
      toast({ 
        title: "Registration Successful", 
        description: "Welcome! You can now set up your Dukaan." 
      });
      
      router.push('/dashboard');
    } catch (error) {
      if (error instanceof Error) {
        toast({
            title: "Registration Failed",
            description: error.message,
            variant: "destructive",
        });
      }
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-muted/40 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
            <GullyDukaanLogo className="h-20 w-auto mx-auto mb-4" />
          <CardTitle className="text-2xl">Create a Dukaan Account</CardTitle>
          <CardDescription>
            Join our platform and start selling today.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister}>
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="ownerName">Your Name</Label>
                <Input
                  id="ownerName"
                  placeholder="e.g., John Doe"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="storeName">Dukaan Name</Label>
                <Input
                  id="storeName"
                  placeholder="e.g., John's General Store"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  required
                />
              </div>
               <div className="grid gap-2">
                <Label htmlFor="email">Contact Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="dukaan@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
               <div className="grid gap-2">
                <Label htmlFor="phone">Contact Phone</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="10-digit mobile number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-2 relative">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-7 h-7 w-7 text-muted-foreground"
                    onClick={() => setShowPassword(prev => !prev)}
                >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
              <Button type="submit" className="w-full">
                Create Account
              </Button>
            </div>
          </form>
        </CardContent>
         <CardFooter className="flex justify-center text-sm">
            <p className="text-muted-foreground">Already have an account?&nbsp;</p>
            <Link href="/dashboard/login" className="font-semibold text-primary hover:underline">
                Login
            </Link>
        </CardFooter>
      </Card>
    </div>
  )
}
