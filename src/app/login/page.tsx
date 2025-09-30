
'use client';

import React, { useState } from 'react';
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
import { GullyBazaarLogo } from '@/components/ui/gullybazaar-logo';
import { useAuth, UserType } from '@/context/auth-context';
import Link from 'next/link';
import { Eye, EyeOff, Loader2, User as UserIcon, Building, Bike, UserCog } from 'lucide-react';
import Image from 'next/image';

type Role = 'customer' | 'partner' | 'delivery' | 'admin' | null;

function RoleSelector({ onSelectRole }: { onSelectRole: (role: Exclude<Role, null>) => void }) {
  return (
    <div>
        <CardTitle className="text-2xl mb-2">Welcome Back!</CardTitle>
        <CardDescription className="mb-6">Please select your role to continue.</CardDescription>
        <div className="grid gap-4">
             <Button variant="outline" size="lg" className="justify-start h-14 text-left" onClick={() => onSelectRole('customer')}>
                <UserIcon className="mr-4" />
                <div className='grid'>
                    <span className='font-semibold'>Customer</span>
                    <span className='font-normal text-muted-foreground text-xs'>Shop from your local stores.</span>
                </div>
            </Button>
            <Button variant="outline" size="lg" className="justify-start h-14 text-left" onClick={() => onSelectRole('partner')}>
                <Building className="mr-4" />
                <div className='grid'>
                    <span className='font-semibold'>Dukaan Partner</span>
                    <span className='font-normal text-muted-foreground text-xs'>Manage your store dashboard.</span>
                </div>
            </Button>
             <Button variant="outline" size="lg" className="justify-start h-14 text-left" onClick={() => onSelectRole('delivery')}>
                <Bike className="mr-4" />
                 <div className='grid'>
                    <span className='font-semibold'>Delivery Partner</span>
                    <span className='font-normal text-muted-foreground text-xs'>View and manage your deliveries.</span>
                </div>
            </Button>
            <Button variant="outline" size="lg" className="justify-start h-14 text-left" onClick={() => onSelectRole('admin')}>
                <UserCog className="mr-4" />
                 <div className='grid'>
                    <span className='font-semibold'>Admin</span>
                    <span className='font-normal text-muted-foreground text-xs'>Access the administration panel.</span>
                </div>
            </Button>
        </div>
    </div>
  );
}


function LoginForm({ userType, onBack }: { userType: UserType, onBack: () => void }) {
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
          router.push('/delivery'); // This route doesn't exist yet, but for future use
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
        case 'admin': return 'admin@gullybazaar.com';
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
    <div>
        <button onClick={onBack} className='text-sm text-muted-foreground hover:text-primary mb-4'>&larr; Back to role selection</button>
        <CardHeader className='p-0'>
            <CardTitle className="text-2xl capitalize">{userType === 'dukaan' ? 'Dukaan Partner' : userType} Login</CardTitle>
            <CardDescription className='pt-1'>
            Please enter your credentials to continue.
            </CardDescription>
      </CardHeader>
      <CardContent className='p-0 pt-6'>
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
         {registrationLink && (
            <div className="mt-4 text-center text-sm">
                Don&apos;t have an account?{' '}
                <Link href={registrationLink} className="underline font-semibold text-primary">
                Register now
                </Link>
            </div>
        )}
      </CardContent>
    </div>
  );
}


export default function LoginPage() {
  const [selectedRole, setSelectedRole] = useState<Role>(null);

  const handleSelectRole = (role: Exclude<Role, null>) => {
      // Map general 'partner' to 'dukaan' for the form
      if (role === 'partner') {
        setSelectedRole('dukaan');
      } else {
        setSelectedRole(role);
      }
  };
  
  const handleBack = () => {
    setSelectedRole(null);
  };

  return (
    <div className="w-full min-h-screen lg:grid lg:grid-cols-2">
      <div className="flex items-center justify-center py-12">
        <div className="mx-auto grid w-[380px] gap-6">
          <div className="grid gap-2 text-left">
             <Link href="/" className="flex items-center -ml-4 mb-4">
                <GullyBazaarLogo className="h-28 w-auto" />
            </Link>
          </div>

          {!selectedRole ? (
            <RoleSelector onSelectRole={handleSelectRole} />
          ) : (
            <LoginForm userType={selectedRole as UserType} onBack={handleBack} />
          )}
          
        </div>
      </div>
      <div className="hidden bg-muted lg:block">
        <Image
          src="https://images.unsplash.com/photo-1556742111-a3297a0f4420?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
          alt="Image"
          width="1920"
          height="1080"
          className="h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
          data-ai-hint="local store"
        />
      </div>
    </div>
  )
}
