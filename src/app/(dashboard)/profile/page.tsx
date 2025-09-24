
'use client';

import { useSettings } from '@/context/settings-context';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Globe, Instagram, Facebook, Twitter, User } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';

function SocialLink({ href, icon: Icon, label }: { href: string, icon: React.ElementType, label: string }) {
    if (!href) return null;
    return (
        <Button variant="outline" asChild>
            <a href={href} target="_blank" rel="noopener noreferrer">
                <Icon className="mr-2 h-4 w-4" />
                {label}
            </a>
        </Button>
    )
}

export default function ProfilePage() {
  const { settings } = useSettings();
  const defaultAvatar = PlaceHolderImages.find((img) => img.id === '6');
  const avatarUrl = settings.avatar || defaultAvatar?.imageUrl;

  return (
    <div className="mx-auto grid w-full max-w-4xl gap-6">
        <div className="flex flex-col items-start gap-2 mb-4">
            <h1 className="text-3xl font-bold tracking-tight">Vendor Profile</h1>
            <p className="text-muted-foreground">
                This is how your profile appears to customers.
            </p>
        </div>
      <Card>
        <CardHeader className="items-center text-center">
            <Avatar className="h-24 w-24 mb-4">
                {avatarUrl ? (
                <AvatarImage src={avatarUrl} alt="Vendor Avatar" />
                ) : (
                <AvatarFallback>
                    <User className="h-12 w-12 text-muted-foreground" />
                </AvatarFallback>
                )}
            </Avatar>
          <CardTitle className="text-3xl">{settings.storeName}</CardTitle>
          <CardDescription className="text-lg">{settings.storeTagline}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
            <div className="text-center">
                <p className="text-muted-foreground">{settings.storeDescription}</p>
            </div>
          
            <div className="grid gap-2">
                <h3 className="text-lg font-semibold">Address</h3>
                <p className="text-muted-foreground">{settings.storeAddress}</p>
            </div>

            <div className="grid gap-4">
                <h3 className="text-lg font-semibold">Connect with us</h3>
                <div className="flex flex-wrap gap-2">
                    <SocialLink href={settings.websiteUrl} icon={Globe} label="Website" />
                    <SocialLink href={settings.instagramUrl} icon={Instagram} label="Instagram" />
                    <SocialLink href={settings.facebookUrl} icon={Facebook} label="Facebook" />
                    <SocialLink href={settings.twitterUrl} icon={Twitter} label="X (Twitter)" />
                </div>
            </div>

            <div className="grid gap-2">
                <h3 className="text-lg font-semibold">Owner Information</h3>
                <p className="text-muted-foreground">
                    <strong>Name:</strong> {settings.ownerName}
                </p>
                <p className="text-muted-foreground">
                    <strong>Email:</strong> {settings.ownerEmail}
                </p>
                 <p className="text-muted-foreground">
                    <strong>Phone:</strong> {settings.ownerPhone}
                </p>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
