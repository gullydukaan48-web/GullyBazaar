
'use client';

import React, { useState } from 'react';
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useAuth } from '@/context/auth-context';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Eye, EyeOff } from 'lucide-react';

function EmailLoginForm({ userType = 'customer' }: { userType?: 'customer' | 'dukaan' }) {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const { login } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      login(email, password, userType);
      
      if (userType === 'dukaan') {
        toast({ title: "Login Successful", description: "Welcome to your dashboard." });
        router.push('/dashboard');
      } else {
        toast({ title: "Login Successful", description: "Welcome back!" });
        router.push('/');
      }
    } catch (error) {
      if (error instanceof Error) {
        toast({
          title: "Login Failed",
          description: error.message,
          variant: "destructive",
        });
      }
    }
  };

  const defaultEmail = userType === 'dukaan' ? 'dukaan@example.com' : 'customer@example.com';

  return (
    <form onSubmit={handleLogin}>
      <div className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder={defaultEmail}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="grid gap-2 relative">
          <div className="flex items-center">
            <Label htmlFor="password">Password</Label>
            <Link
              href="#"
              className="ml-auto inline-block text-sm underline"
            >
              Forgot your password?
            </Link>
          </div>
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
                className="absolute right-1 top-8 h-7 w-7 text-muted-foreground"
                onClick={() => setShowPassword(prev => !prev)}
            >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </Button>
        </div>
        <Button type="submit" className="w-full">
          Login with Email
        </Button>
      </div>
    </form>
  )
}

function MobileLoginForm({ userType = 'customer' }: { userType?: 'customer' | 'dukaan' }) {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const { loginWithOtp, login } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length === 10) {
      setOtpSent(true);
      toast({
        title: "OTP Sent",
        description: "An OTP has been sent to your mobile number (use any 6 digits).",
      });
    } else {
        toast({
            title: "Invalid Phone Number",
            description: "Please enter a valid 10-digit mobile number.",
            variant: "destructive",
        });
    }
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length === 6) {
        try {
            if (userType === 'dukaan') {
                // Mock dukaan OTP login
                login('vendor@example.com', 'password123', 'dukaan', { name: 'Dukaan Owner' });
                toast({ title: "Login Successful", description: "Welcome to your dashboard." });
                router.push('/dashboard');
            } else {
                loginWithOtp(phone, otp);
                toast({ title: "Login Successful", description: "Welcome!" });
                router.push('/');
            }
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
            title: "Invalid OTP",
            description: "Please enter a valid 6-digit OTP.",
            variant: "destructive",
        });
    }
  };

  return (
    <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp}>
        <div className="grid gap-4">
            <div className="grid gap-2">
                <Label htmlFor="phone">Mobile Number</Label>
                <Input
                    id="phone"
                    type="tel"
                    placeholder="10-digit mobile number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    required
                    disabled={otpSent}
                />
            </div>

            {otpSent && (
                 <div className="grid gap-2">
                    <Label htmlFor="otp">One-Time Password (OTP)</Label>
                    <Input
                        id="otp"
                        type="text"
                        placeholder="6-digit OTP"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        required
                    />
                </div>
            )}
           
            <Button type="submit" className="w-full">
                {otpSent ? 'Verify OTP & Login' : 'Send OTP'}
            </Button>

            {otpSent && (
                <Button variant="link" size="sm" onClick={() => setOtpSent(false)} className="mx-auto">
                    Change number
                </Button>
            )}
        </div>
    </form>
  )
}

function LoginPortal({ userType }: { userType: 'customer' | 'dukaan' }) {
    const title = userType === 'customer' ? 'Customer Login' : 'Dukaan Login';
    const description = userType === 'customer' 
        ? "Enter your mobile number to get started."
        : "Access your dashboard to manage your store.";
    const emailDescription = userType === 'customer' 
        ? "Welcome back! Please enter your details to login."
        : "Welcome back! Please enter your details to access your dashboard.";

    const registrationLink = userType === 'customer' ? '#' : '/dashboard/register';
    const registrationLinkText = userType === 'customer' ? 'Sign up' : 'Register';


    return (
        <Tabs defaultValue="mobile" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="mobile">Mobile Number</TabsTrigger>
                <TabsTrigger value="email">Email</TabsTrigger>
            </TabsList>
            <TabsContent value="mobile">
                 <Card className="border-t-0 rounded-t-none">
                    <CardHeader>
                        <CardTitle className="text-2xl">{title}</CardTitle>
                        <CardDescription>
                            {description}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <MobileLoginForm userType={userType} />
                    </CardContent>
                    <CardFooter className="flex justify-center text-sm">
                        <p className="text-muted-foreground">Don't have an account?&nbsp;</p>
                        <Link href={registrationLink} className="font-semibold text-primary hover:underline">
                            {registrationLinkText}
                        </Link>
                    </CardFooter>
                </Card>
            </TabsContent>
            <TabsContent value="email">
                 <Card className="border-t-0 rounded-t-none">
                    <CardHeader>
                        <CardTitle className="text-2xl">{title}</CardTitle>
                        <CardDescription>
                           {emailDescription}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <EmailLoginForm userType={userType} />
                    </CardContent>
                     <CardFooter className="flex justify-center text-sm">
                        <p className="text-muted-foreground">Don't have an account?&nbsp;</p>
                        <Link href={registrationLink} className="font-semibold text-primary hover:underline">
                            {registrationLinkText}
                        </Link>
                    </CardFooter>
                </Card>
            </TabsContent>
        </Tabs>
    );
}

export default function LoginPage() {
  return (
    <div className="container py-12 flex justify-center">
      <Tabs defaultValue="customer" className="w-full max-w-md">
        <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="customer">Customer</TabsTrigger>
            <TabsTrigger value="dukaan">Dukaan</TabsTrigger>
        </TabsList>
        <TabsContent value="customer">
            <LoginPortal userType="customer" />
        </TabsContent>
        <TabsContent value="dukaan">
            <LoginPortal userType="dukaan" />
        </TabsContent>
      </Tabs>
    </div>
  )
}

    