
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
    <div className="flex items-center justify-center min-h-screen bg-muted/40 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
            <Link href="/" className="flex justify-center">
                <GullyBazaarLogo className="h-20 w-auto mx-auto mb-4" />
            </Link>
            <CardTitle className="text-2xl">Become a GullyBazaar Partner</CardTitle>
            <CardDescription>
                Join our platform and start selling today.
            </CardDescription>
        </CardHeader>
        <CardContent>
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
        </CardContent>
         <CardFooter className="flex justify-center text-sm">
            <p className="text-muted-foreground">Already have an account?&nbsp;</p>
            <Link href="/login" className="font-semibold text-primary hover:underline">
                Login
            </Link>
        </CardFooter>
      </Card>
    </div>
  )
}
