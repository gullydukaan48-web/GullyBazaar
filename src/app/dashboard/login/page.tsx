
'use client';

import React from 'react';
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { GullyDukaanLogo } from '@/components/ui/gullydukaan-logo';
import { useAuth } from '@/context/auth-context';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';

export default function VendorLoginPage() {
  const [email, setEmail] = React.useState('vendor@example.com');
  const [password, setPassword] = React.useState('password123');
  const [showPassword, setShowPassword] = React.useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const { login } = useAuth();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Mock login logic for vendor
    if (email === 'vendor@example.com' && password === 'password123') {
      try {
        login('customer@example.com', 'password123'); // Using a default customer login for demo
        toast({ title: "Login Successful", description: "Welcome to your dashboard." });
        router.push('/dashboard');
      } catch (error) {
         if (error instanceof Error) {
            toast({
              title: "Login Failed",
              description: error.message,
              variant: "destructive",
            });
          }
      }
    } else {
      toast({
        title: "Login Failed",
        description: "Invalid vendor credentials.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-muted/40">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
            <GullyDukaanLogo className="h-20 w-auto mx-auto mb-4" />
          <CardTitle className="text-2xl">Vendor Login</CardTitle>
          <CardDescription>
            Enter your credentials to access your dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin}>
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="vendor@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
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
                    {showPassword ? <EyeOff /> : <Eye />}
                </Button>
              </div>
              <Button type="submit" className="w-full">
                Login
              </Button>
            </div>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center text-sm">
            <p className="text-muted-foreground">Don't have an account?&nbsp;</p>
            <Link href="/dashboard/register" className="font-semibold text-primary hover:underline">
                Register
            </Link>
        </CardFooter>
      </Card>
    </div>
  )
}
