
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
import { useSettings } from '@/context/settings-context';
import Link from 'next/link';

export default function VendorRegisterPage() {
  const [ownerName, setOwnerName] = React.useState('');
  const [storeName, setStoreName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [password, setPassword] = React.useState('');
  
  const { toast } = useToast();
  const router = useRouter();
  const { setSettings } = useSettings();

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    
    // In a real app, this would involve a backend API call to create the vendor account.
    // For this prototype, we'll just update the settings context and simulate a login.
    
    setSettings({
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
    });

    toast({ 
      title: "Registration Successful", 
      description: "Welcome! You can now set up your store." 
    });
    
    // In a real app, you would also log the user in here.
    // For now, we'll just redirect them to the dashboard.
    router.push('/dashboard');
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-muted/40 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
            <GullyDukaanLogo className="h-20 w-auto mx-auto mb-4" />
          <CardTitle className="text-2xl">Create a Vendor Account</CardTitle>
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
                <Label htmlFor="storeName">Store Name</Label>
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
                  placeholder="vendor@example.com"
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
              <div className="grid gap-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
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
