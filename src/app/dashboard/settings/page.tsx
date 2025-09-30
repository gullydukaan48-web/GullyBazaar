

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
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useSettings } from '@/context/settings-context';
import type { Settings } from '@/context/settings-context';
import { useAuth } from '@/context/auth-context';

export default function SettingsPage() {
  const { toast } = useToast();
  const { settings, setSettings } = useSettings();
  const { user, updateUser } = useAuth();
  
  const [localSettings, setLocalSettings] = useState<Settings>(settings);

  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    // Sync local state if the context provides new initial data
    // This happens when the user data is loaded from Firestore
    if (user && JSON.stringify(settings) !== JSON.stringify(localSettings)) {
        const newInitialSettings = {
            ...settings, // Keep local UI settings
            ownerName: user.name,
            ownerEmail: user.email,
            ownerPhone: user.phone || '',
            pincode: user.pincode || '',
            storeName: user.storeName || '',
        };
        
        // Only update if there's a difference to prevent loops
        if (JSON.stringify(newInitialSettings) !== JSON.stringify(localSettings)) {
          setLocalSettings(newInitialSettings);
        }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, settings]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setLocalSettings(prev => ({ ...prev, [id]: value }));
  };

  const handleSwitchChange = (id: keyof Settings, checked: boolean) => {
    setLocalSettings(prev => ({ ...prev, [id]: checked }));
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setLocalSettings(prev => ({...prev, [id]: value === '' ? '' : Number(value) }));
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setLocalSettings(prev => ({ ...prev, avatar: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveAvatar = () => {
    setLocalSettings(prev => ({ ...prev, avatar: null }));
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  }

  const handleSaveChanges = () => {
    // Make sure numbers are numbers, not empty strings
    const settingsToSave = {
      ...localSettings,
      deliveryRadius: Number(localSettings.deliveryRadius) || 0,
      deliveryFee: Number(localSettings.deliveryFee) || 0,
    };
    // Save to local storage (UI state)
    setSettings(settingsToSave);

    // Sync core user details with auth context and Firestore
    if (user && user.type === 'dukaan') {
        updateUser({
            name: settingsToSave.ownerName,
            email: settingsToSave.ownerEmail,
            phone: settingsToSave.ownerPhone,
            pincode: settingsToSave.pincode,
            storeName: settingsToSave.storeName,
        });
    }

    toast({
      title: "Settings Saved",
      description: "Your changes have been successfully saved.",
    });
    window.scrollTo(0, 0);
  };
  
  const handleCancel = () => {
    // Revert local changes back to the master settings from context
    if (user) {
       const masterSettings = {
            ...settings, // Keep local UI settings
            ownerName: user.name,
            ownerEmail: user.email,
            ownerPhone: user.phone || '',
            pincode: user.pincode || '',
            storeName: user.storeName || '',
        };
        setLocalSettings(masterSettings);
    } else {
        setLocalSettings(settings);
    }
  }

  const avatar = localSettings.avatar;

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
                    <Input id="storeName" value={localSettings.storeName} onChange={handleInputChange} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="storeTagline">Store Tagline</Label>
                    <Input id="storeTagline" value={localSettings.storeTagline} onChange={handleInputChange} />
                </div>
            </div>
             <div className="grid gap-2">
              <Label htmlFor="storeDescription">Store Description</Label>
              <Textarea
                id="storeDescription"
                value={localSettings.storeDescription} onChange={handleInputChange}
              />
            </div>
             <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="storeAddress">Full Address</Label>
                    <Textarea
                        id="storeAddress"
                        value={localSettings.storeAddress} onChange={handleInputChange}
                    />
                </div>
                 <div className="grid gap-2">
                    <Label htmlFor="pincode">Dukaan Pincode</Label>
                    <Input id="pincode" value={localSettings.pincode} onChange={handleInputChange} placeholder="6-digit pincode" />
                </div>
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
                    <Input id="instagramUrl" value={localSettings.instagramUrl} onChange={handleInputChange} placeholder="https://instagram.com/your-store" />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="facebookUrl">Facebook</Label>
                    <Input id="facebookUrl" value={localSettings.facebookUrl} onChange={handleInputChange} placeholder="https://facebook.com/your-store" />
                </div>
            </div>
             <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="twitterUrl">X (Twitter)</Label>
                    <Input id="twitterUrl" value={localSettings.twitterUrl} onChange={handleInputChange} placeholder="https://x.com/your-store" />
                </div>
            </div>
             <Separator className="my-2" />
             <div className="grid gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="websiteUrl">Personal Website URL</Label>
                    <Input id="websiteUrl" value={localSettings.websiteUrl} onChange={handleInputChange} placeholder="https://your-store.com" />
                </div>
                <div className="flex items-center justify-between space-x-2 rounded-lg border p-4">
                  <Label htmlFor="routeWebsiteOrders" className="flex flex-col space-y-1">
                    <span>Route Website Orders</span>
                    <span className="font-normal leading-snug text-muted-foreground">
                        Enable this to route orders from your personal website to the GullyBazaar dashboard. Requires setup.
                    </span>
                  </Label>
                  <Switch id="routeWebsiteOrders" checked={localSettings.routeWebsiteOrders} onCheckedChange={(c) => handleSwitchChange('routeWebsiteOrders', c)} />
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
              <Switch id="acceptOrders" checked={localSettings.acceptOrders} onCheckedChange={(c) => handleSwitchChange('acceptOrders', c)} />
            </div>
             <div className="flex items-center justify-between space-x-2">
              <Label htmlFor="codPayments" className="flex flex-col space-y-1">
                <span>Cash on Delivery (COD)</span>
                 <span className="font-normal leading-snug text-muted-foreground">
                    Allow customers to pay on delivery.
                </span>
              </Label>
              <Switch id="codPayments" checked={localSettings.codPayments} onCheckedChange={(c) => handleSwitchChange('codPayments', c)} />
            </div>
             <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="deliveryRadius">Delivery Radius (in km)</Label>
                    <Input id="deliveryRadius" type="number" value={localSettings.deliveryRadius} onChange={handleNumberChange} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="deliveryFee">Delivery Fee (₹)</Label>
                    <Input id="deliveryFee" type="number" value={localSettings.deliveryFee} onChange={handleNumberChange} />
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
                    <Input id="ownerName" value={localSettings.ownerName} onChange={handleInputChange} />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="ownerEmail">Contact Email</Label>
                    <Input id="ownerEmail" type="email" value={localSettings.ownerEmail} onChange={handleInputChange} />
                </div>
            </div>
             <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="ownerPhone">Contact Phone</Label>
                    <Input id="ownerPhone" type="tel" value={localSettings.ownerPhone} onChange={handleInputChange} />
                </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={handleCancel}>Cancel</Button>
            <Button onClick={handleSaveChanges}>Save Changes</Button>
        </div>
      </div>
    </div>
  );
}

    