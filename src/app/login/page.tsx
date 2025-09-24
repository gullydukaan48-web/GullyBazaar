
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
import Link from "next/link"
import { useAuth } from '@/context/auth-context';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

function EmailLoginForm() {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const { login } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      login(email, password);
      toast({ title: "Login Successful", description: "Welcome back!" });
      router.push('/');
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

  return (
    <form onSubmit={handleLogin}>
      <div className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="customer@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="grid gap-2">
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
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <Button type="submit" className="w-full">
          Login with Email
        </Button>
      </div>
    </form>
  )
}

function MobileLoginForm() {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const { loginWithOtp } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, you would integrate with an OTP service like Firebase Auth or Twilio.
    // For now, we just simulate the OTP being sent.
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
            loginWithOtp(phone, otp);
            toast({ title: "Login Successful", description: "Welcome!" });
            router.push('/');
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

function CustomerLogin() {
    return (
        <Tabs defaultValue="mobile" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="mobile">Mobile Number</TabsTrigger>
                <TabsTrigger value="email">Email</TabsTrigger>
            </TabsList>
            <TabsContent value="mobile">
                 <Card className="border-t-0 rounded-t-none">
                    <CardHeader>
                        <CardTitle className="text-2xl">Customer Login</CardTitle>
                        <CardDescription>
                            Enter your mobile number to get started.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <MobileLoginForm />
                    </CardContent>
                </Card>
            </TabsContent>
            <TabsContent value="email">
                 <Card className="border-t-0 rounded-t-none">
                    <CardHeader>
                        <CardTitle className="text-2xl">Customer Login</CardTitle>
                        <CardDescription>
                            Welcome back! Please enter your details to login.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <EmailLoginForm />
                    </CardContent>
                </Card>
            </TabsContent>
        </Tabs>
    );
}

function DukaanLogin() {
    return (
        <Card className="border-t-0 rounded-t-none">
            <CardHeader>
                <CardTitle className="text-2xl">Dukaan / Vendor Login</CardTitle>
                <CardDescription>
                    Access your vendor dashboard to manage your store, products, and orders.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4 text-center">
                 <p>Click the button below to proceed to the vendor login page.</p>
                 <Button asChild size="lg">
                    <Link href="/dashboard/login">
                        Go to Vendor Login
                    </Link>
                 </Button>
            </CardContent>
        </Card>
    )
}

export default function LoginPage() {
  return (
    <div className="container py-12 flex justify-center">
      <Tabs defaultValue="customer" className="w-full max-w-md">
        <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="customer">Customer</TabsTrigger>
            <TabsTrigger value="dukaan">Dukaan Login</TabsTrigger>
        </TabsList>
        <TabsContent value="customer">
            <CustomerLogin />
        </TabsContent>
        <TabsContent value="dukaan">
            <DukaanLogin />
        </TabsContent>
      </Tabs>
    </div>
  )
}
