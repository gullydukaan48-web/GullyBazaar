'use client';

import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from '@/components/ui/dialog';

export default function SettingsPage() {
  const defaultAvatar = PlaceHolderImages.find((img) => img.id === '6');
  const [avatar, setAvatar] = useState<string | null>(defaultAvatar?.imageUrl || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveAvatar = () => {
    setAvatar(null);
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  }

  return (
    <div className="mx-auto grid w-full max-w-4xl gap-6">
      <div className="flex flex-col items-start gap-2 mb-4">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Manage your store settings and business information.
        </p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Business Information</CardTitle>
            <CardDescription>
              Update your store's public details.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="store-name">Store Name</Label>
                    <Input id="store-name" defaultValue="Ria Boutique" />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="store-tagline">Store Tagline</Label>
                    <Input id="store-tagline" defaultValue="Exquisite ethnic wear for every occasion" />
                </div>
            </div>
             <div className="grid gap-2">
              <Label htmlFor="store-description">Store Description</Label>
              <Textarea
                id="store-description"
                defaultValue="Ria Boutique offers a curated collection of high-quality sarees, lehengas, and kurtas. We believe in celebrating Indian craftsmanship and bringing you the latest trends in ethnic fashion."
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="store-address">Full Address</Label>
              <Textarea
                id="store-address"
                defaultValue="123, Fashion Street, Commercial Road, Bangalore, Karnataka 560001, India"
              />
            </div>
            
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Social & Web Profiles</CardTitle>
            <CardDescription>
              Link your social media accounts and website.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
            <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="instagram-url">Instagram</Label>
                    <Input id="instagram-url" placeholder="https://instagram.com/riaboutique" />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="facebook-url">Facebook</Label>
                    <Input id="facebook-url" placeholder="https://facebook.com/riaboutique" />
                </div>
            </div>
             <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="twitter-url">X (Twitter)</Label>
                    <Input id="twitter-url" placeholder="https://x.com/riaboutique" />
                </div>
            </div>
             <Separator className="my-2" />
             <div className="grid gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="website-url">Personal Website URL</Label>
                    <Input id="website-url" placeholder="https://riaboutique.com" />
                </div>
                <div className="flex items-center justify-between space-x-2 rounded-lg border p-4">
                  <Label htmlFor="order-routing" className="flex flex-col space-y-1">
                    <span>Route Website Orders</span>
                    <span className="font-normal leading-snug text-muted-foreground">
                        Enable this to route orders from your personal website to the GullyDukaan dashboard. Requires setup.
                    </span>
                  </Label>
                  <Switch id="order-routing" />
                </div>
             </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Store Settings</CardTitle>
            <CardDescription>
              Manage your store's operational settings.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
             <div className="flex items-center justify-between space-x-2">
              <Label htmlFor="accept-orders" className="flex flex-col space-y-1">
                <span>Accepting Online Orders</span>
                <span className="font-normal leading-snug text-muted-foreground">
                    Disable this to temporarily stop receiving new orders.
                </span>
              </Label>
              <Switch id="accept-orders" defaultChecked />
            </div>
             <div className="flex items-center justify-between space-x-2">
              <Label htmlFor="cod-payments" className="flex flex-col space-y-1">
                <span>Cash on Delivery (COD)</span>
                 <span className="font-normal leading-snug text-muted-foreground">
                    Allow customers to pay on delivery.
                </span>
              </Label>
              <Switch id="cod-payments" defaultChecked />
            </div>
             <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="delivery-radius">Delivery Radius (in km)</Label>
                    <Input id="delivery-radius" type="number" defaultValue="10" />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="delivery-fee">Delivery Fee (₹)</Label>
                    <Input id="delivery-fee" type="number" defaultValue="50" />
                </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Owner Details</CardTitle>
            <CardDescription>
              Manage your personal and contact information.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
            <div className="flex items-start gap-4">
               <Dialog>
                 <DialogTrigger asChild>
                    <Avatar className="w-20 h-20 cursor-pointer">
                        {avatar ? (
                            <AvatarImage src={avatar} alt="Owner Avatar" />
                        ) : (
                            <AvatarFallback>
                                <User className="w-10 h-10 text-muted-foreground" />
                            </AvatarFallback>
                        )}
                    </Avatar>
                 </DialogTrigger>
                 <DialogContent className="p-0 border-0 w-auto bg-transparent shadow-none">
                   {avatar && <Image src={avatar} alt="Owner Avatar" width={512} height={512} className="rounded-lg" />}
                 </DialogContent>
               </Dialog>
                <div className="grid gap-2 flex-1">
                     <Label>Profile Picture</Label>
                     <div className="flex items-center gap-2">
                        <Input id="picture" type="file" className="hidden" ref={fileInputRef} onChange={handleFileChange} accept="image/*" />
                        <Button variant="outline" size="sm" onClick={handleUploadClick}>Change</Button>
                        {avatar && <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={handleRemoveAvatar}>Remove</Button>}
                     </div>
                     <p className="text-xs text-muted-foreground">
                        Upload a new profile picture. Recommended size: 200x200px.
                     </p>
                </div>
            </div>

             <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="owner-name">Owner Name</Label>
                    <Input id="owner-name" defaultValue="Ria Sharma" />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="owner-email">Contact Email</Label>
                    <Input id="owner-email" type="email" defaultValue="ria.sharma@example.com" />
                </div>
            </div>
             <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="owner-phone">Contact Phone</Label>
                    <Input id="owner-phone" type="tel" defaultValue="+91 98765 43210" />
                </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
            <Button variant="outline">Cancel</Button>
            <Button>Save Changes</Button>
        </div>
      </div>
    </div>
  );
}
