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
import { useToast } from '@/hooks/use-toast';

export default function SettingsPage() {
  const { toast } = useToast();
  const defaultAvatar = PlaceHolderImages.find((img) => img.id === '6');

  const [settings, setSettings] = useState({
    storeName: "Ria Boutique",
    storeTagline: "Exquisite ethnic wear for every occasion",
    storeDescription: "Ria Boutique offers a curated collection of high-quality sarees, lehengas, and kurtas. We believe in celebrating Indian craftsmanship and bringing you the latest trends in ethnic fashion.",
    storeAddress: "123, Fashion Street, Commercial Road, Bangalore, Karnataka 560001, India",
    instagramUrl: "https://instagram.com/riaboutique",
    facebookUrl: "https://facebook.com/riaboutique",
    twitterUrl: "https://x.com/riaboutique",
    websiteUrl: "https://riaboutique.com",
    routeWebsiteOrders: false,
    acceptOrders: true,
    codPayments: true,
    deliveryRadius: 10,
    deliveryFee: 50,
    ownerName: "Ria Sharma",
    ownerEmail: "ria.sharma@example.com",
    ownerPhone: "+91 98765 43210"
  });

  const [avatar, setAvatar] = useState<string | null>(defaultAvatar?.imageUrl || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setSettings(prev => ({ ...prev, [id]: value }));
  };

  const handleSwitchChange = (id: keyof typeof settings, checked: boolean) => {
    setSettings(prev => ({ ...prev, [id]: checked }));
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setSettings(prev => ({...prev, [id]: Number(value) }));
  }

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

  const handleSaveChanges = () => {
    // Here you would typically make an API call to save the settings
    console.log("Saving settings:", { ...settings, avatar });
    toast({
      title: "Settings Saved",
      description: "Your changes have been successfully saved.",
    });
  };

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
                    <Label htmlFor="storeName">Store Name</Label>
                    <Input id="storeName" value={settings.storeName} onChange={handleInputChange} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="storeTagline">Store Tagline</Label>
                    <Input id="storeTagline" value={settings.storeTagline} onChange={handleInputChange} />
                </div>
            </div>
             <div className="grid gap-2">
              <Label htmlFor="storeDescription">Store Description</Label>
              <Textarea
                id="storeDescription"
                value={settings.storeDescription} onChange={handleInputChange}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="storeAddress">Full Address</Label>
              <Textarea
                id="storeAddress"
                value={settings.storeAddress} onChange={handleInputChange}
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
                    <Label htmlFor="instagramUrl">Instagram</Label>
                    <Input id="instagramUrl" value={settings.instagramUrl} onChange={handleInputChange} placeholder="https://instagram.com/your-store" />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="facebookUrl">Facebook</Label>
                    <Input id="facebookUrl" value={settings.facebookUrl} onChange={handleInputChange} placeholder="https://facebook.com/your-store" />
                </div>
            </div>
             <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="twitterUrl">X (Twitter)</Label>
                    <Input id="twitterUrl" value={settings.twitterUrl} onChange={handleInputChange} placeholder="https://x.com/your-store" />
                </div>
            </div>
             <Separator className="my-2" />
             <div className="grid gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="websiteUrl">Personal Website URL</Label>
                    <Input id="websiteUrl" value={settings.websiteUrl} onChange={handleInputChange} placeholder="https://your-store.com" />
                </div>
                <div className="flex items-center justify-between space-x-2 rounded-lg border p-4">
                  <Label htmlFor="routeWebsiteOrders" className="flex flex-col space-y-1">
                    <span>Route Website Orders</span>
                    <span className="font-normal leading-snug text-muted-foreground">
                        Enable this to route orders from your personal website to the GullyDukaan dashboard. Requires setup.
                    </span>
                  </Label>
                  <Switch id="routeWebsiteOrders" checked={settings.routeWebsiteOrders} onCheckedChange={(c) => handleSwitchChange('routeWebsiteOrders', c)} />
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
              <Label htmlFor="acceptOrders" className="flex flex-col space-y-1">
                <span>Accepting Online Orders</span>
                <span className="font-normal leading-snug text-muted-foreground">
                    Disable this to temporarily stop receiving new orders.
                </span>
              </Label>
              <Switch id="acceptOrders" checked={settings.acceptOrders} onCheckedChange={(c) => handleSwitchChange('acceptOrders', c)} />
            </div>
             <div className="flex items-center justify-between space-x-2">
              <Label htmlFor="codPayments" className="flex flex-col space-y-1">
                <span>Cash on Delivery (COD)</span>
                 <span className="font-normal leading-snug text-muted-foreground">
                    Allow customers to pay on delivery.
                </span>
              </Label>
              <Switch id="codPayments" checked={settings.codPayments} onCheckedChange={(c) => handleSwitchChange('codPayments', c)} />
            </div>
             <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="deliveryRadius">Delivery Radius (in km)</Label>
                    <Input id="deliveryRadius" type="number" value={settings.deliveryRadius} onChange={handleNumberChange} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="deliveryFee">Delivery Fee (₹)</Label>
                    <Input id="deliveryFee" type="number" value={settings.deliveryFee} onChange={handleNumberChange} />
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
                    <Label htmlFor="ownerName">Owner Name</Label>
                    <Input id="ownerName" value={settings.ownerName} onChange={handleInputChange} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="ownerEmail">Contact Email</Label>
                    <Input id="ownerEmail" type="email" value={settings.ownerEmail} onChange={handleInputChange} />
                </div>
            </div>
             <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="ownerPhone">Contact Phone</Label>
                    <Input id="ownerPhone" type="tel" value={settings.ownerPhone} onChange={handleInputChange} />
                </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
            <Button variant="outline">Cancel</Button>
            <Button onClick={handleSaveChanges}>Save Changes</Button>
        </div>
      </div>
    </div>
  );
}
