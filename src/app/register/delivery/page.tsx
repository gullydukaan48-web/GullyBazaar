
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Image from 'next/image';

export default function DeliveryPartnerRegisterPage() {
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [vehicleType, setVehicleType] = React.useState<'bike' | 'scooter' | 'bicycle' | ''>('');
  const [licensePlate, setLicensePlate] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  
  const { toast } = useToast();
  const router = useRouter();
  const { register } = useAuth();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if(!vehicleType) {
        toast({ title: 'Please select a vehicle type.', variant: 'destructive' });
        return;
    }
    setIsLoading(true);

    try {
        const newUserDetails: Omit<User, 'id'> = {
            name,
            email,
            phone,
            type: 'delivery',
            vehicleType: vehicleType,
            licensePlate,
        };

        await register(newUserDetails, password);
        
        toast({ 
            title: "Registration Successful", 
            description: "Welcome! Your delivery partner account has been created." 
        });
        
        router.push('/delivery'); // Redirect to delivery dashboard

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
            <CardTitle className="text-3xl">Become a Delivery Partner</CardTitle>
            <CardDescription>
                Join our fleet and start earning today.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleRegister}>
            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required disabled={isLoading} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={isLoading} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="phone">Mobile Number</Label>
                    <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required disabled={isLoading} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="vehicleType">Vehicle Type</Label>
                    <Select onValueChange={(value) => setVehicleType(value as any)} value={vehicleType} disabled={isLoading}>
                        <SelectTrigger id="vehicleType">
                            <SelectValue placeholder="Select vehicle" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="bike">Motorcycle</SelectItem>
                            <SelectItem value="scooter">Scooter</SelectItem>
                            <SelectItem value="bicycle">Bicycle</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                 <div className="grid gap-2">
                    <Label htmlFor="licensePlate">License Plate</Label>
                    <Input id="licensePlate" value={licensePlate} onChange={(e) => setLicensePlate(e.target.value.toUpperCase())} placeholder="KA-01-AB-1234" disabled={vehicleType === 'bicycle' || isLoading} />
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
                Register as Delivery Partner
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
          src="https://images.unsplash.com/photo-1620336224139-fb2206e89f89?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
          alt="Image of a delivery person on a scooter"
          width="1920"
          height="1080"
          className="h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
          data-ai-hint="delivery scooter"
        />
      </div>
    </div>
  )
}
