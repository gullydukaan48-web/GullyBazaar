
'use client';

import React from 'react';
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { GullyDukaanLogo } from '@/components/ui/gullydukaan-logo';
import { useAuth, UserType } from '@/context/auth-context';
import Link from 'next/link';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

function LoginForm({ userType }: { userType: UserType }) {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const { login } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const user = await login(email, password);
      
      // Additional check for type mismatch after successful Firebase login
      if (user.type !== userType) {
        throw new Error(`You are logged in, but not as a ${userType}. Please check the account type.`);
      }

      toast({ title: "Login Successful", description: `Welcome back, ${user.name}!` });
      
      switch(user.type) {
        case 'dukaan':
          router.push('/dashboard');
          break;
        case 'admin':
          router.push('/admin');
          break;
        case 'delivery':
          router.push('/delivery');
          break;
        case 'customer':
        default:
          router.push('/');
          break;
      }
    } catch (error) {
      if (error instanceof Error) {
        toast({
          title: "Login Failed",
          description: error.message,
          variant: "destructive",
        });
      }
    } finally {
        setIsLoading(false);
    }
  };

  const getPlaceholderEmail = () => {
    switch(userType) {
        case 'admin': return 'admin@gullydukaan.com';
        case 'dukaan': return 'partner@example.com';
        case 'delivery': return 'delivery@example.com';
        case 'customer': return 'customer@example.com';
    }
  }
  
  const getRegistrationLink = () => {
    switch(userType) {
        case 'dukaan': return '/register/partner';
        case 'delivery': return '/register/delivery';
        case 'customer': return '/register/customer';
        case 'admin':
        default: return null;
    }
  }
  
  const registrationLink = getRegistrationLink();

  return (
    <Card className="border-t-0 rounded-t-none">
      <CardHeader>
        <CardTitle className="text-2xl capitalize">{userType} Login</CardTitle>
        <CardDescription>
          Please enter your credentials to continue.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleLogin}>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor={`${userType}-email`}>Email</Label>
              <Input
                id={`${userType}-email`}
                type="email"
                placeholder={getPlaceholderEmail()}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
            <div className="grid gap-2 relative">
              <div className="flex items-center">
                <Label htmlFor={`${userType}-password`}>Password</Label>
                <Link
                  href="#"
                  className="ml-auto inline-block text-sm underline"
                >
                  Forgot your password?
                </Link>
              </div>
              <Input
                id={`${userType}-password`}
                type={showPassword ? 'text' : 'password'}
                value={password}
                placeholder='••••••••'
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
              />
              <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-8 h-7 w-7 text-muted-foreground"
                  onClick={() => setShowPassword(prev => !prev)}
                  disabled={isLoading}
              >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Login
            </Button>
          </div>
        </form>
      </CardContent>
      {registrationLink && (
        <CardContent className="mt-0 text-center text-sm">
            Don&apos;t have an account?{' '}
            <Link href={registrationLink} className="underline font-semibold text-primary">
              Register now
            </Link>
        </CardContent>
      )}
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="container py-12 flex flex-col items-center justify-center gap-6">
      <Link href="/">
        <GullyDukaanLogo className="h-24" />
      </Link>
      <Tabs defaultValue="customer" className="w-full max-w-md">
        <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="customer">Customer</TabsTrigger>
            <TabsTrigger value="dukaan">Partner</TabsTrigger>
            <TabsTrigger value="delivery">Delivery</TabsTrigger>
            <TabsTrigger value="admin">Admin</TabsTrigger>
        </TabsList>
        <TabsContent value="customer">
            <LoginForm userType="customer" />
        </TabsContent>
        <TabsContent value="dukaan">
            <LoginForm userType="dukaan" />
        </TabsContent>
        <TabsContent value="delivery">
            <LoginForm userType="delivery" />
        </TabsContent>
        <TabsContent value="admin">
            <LoginForm userType="admin" />
        </TabsContent>
      </Tabs>
    </div>
  )
}
