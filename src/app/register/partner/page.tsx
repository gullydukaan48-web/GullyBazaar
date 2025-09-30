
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
import { GullyBazaarLogo } from '@/components/ui/gullybazaar-logo';
import { useAuth } from '@/context/auth-context';
import Link from 'next/link';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import type { User } from '@/lib/types';
import Image from 'next/image';

export default function DukaanRegisterPage() {
  const [ownerName, setOwnerName] = React.useState('');
  const [storeName, setStoreName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  
  const { toast } = useToast();
  const router = useRouter();
  const { register } = useAuth();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
        const newUserDetails: Omit<User, 'id'> = {
            name: ownerName,
            email,
            phone,
            type: 'dukaan',
            storeName,
        };

        await register(newUserDetails, password);
        
        toast({ 
            title: "Registration Successful", 
            description: "Welcome! Your partner account has been created." 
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
    } finally {
        setIsLoading(false);
    }
  };

  return (
     <div className="w-full min-h-screen lg:grid lg:grid-cols-2">
      <div className="flex items-center justify-center py-12">
        <div className="mx-auto grid w-[400px] gap-6">
           <Link href="/" className="flex items-center justify-center -ml-4 mb-4">
                <GullyBazaarLogo className="h-28 w-auto" />
            </Link>
          <CardHeader className="text-center p-0">
            <CardTitle className="text-3xl">Become a GullyBazaar Partner</CardTitle>
            <CardDescription>
                Join our platform and start selling today.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleRegister}>
            <div className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="ownerName">Your Name</Label>
                    <Input id="ownerName" placeholder="e.g., John Doe" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} required disabled={isLoading} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="storeName">Store Name</Label>
                    <Input id="storeName" placeholder="e.g., John's General Store" value={storeName} onChange={(e) => setStoreName(e.target.value)} required disabled={isLoading} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="email">Contact Email</Label>
                    <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={isLoading} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="phone">Contact Phone</Label>
                    <Input id="phone" type="tel" placeholder="10-digit mobile number" value={phone} onChange={(e) => setPhone(e.target.value)} required disabled={isLoading} />
                </div>
              </div>
              <div className="grid gap-2 relative">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isLoading}
                />
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-7 h-7 w-7 text-muted-foreground"
                    onClick={() => setShowPassword(prev => !prev)}
                    disabled={isLoading}
                >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Create Partner Account
              </Button>
            </div>
          </form>
           <div className="mt-4 text-center text-sm">
            <p className="text-muted-foreground">Already have an account?&nbsp;</p>
            <Link href="/login" className="font-semibold text-primary hover:underline">
                Login
            </Link>
          </div>
        </div>
      </div>
       <div className="hidden bg-muted lg:block">
        <Image
          src="https://images.unsplash.com/photo-1570857502907-180482b93668?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
          alt="Image of a local store"
          width="1920"
          height="1080"
          className="h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
          data-ai-hint="local store"
        />
      </div>
    </div>
  )
}
