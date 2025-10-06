
'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Globe, Instagram, Facebook, Twitter, User, Star, MapPin, Pencil, Bookmark, Edit } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import Map from '@/components/map';
import type { Settings } from '@/context/settings-context';
import Link from 'next/link';

function SocialLink({ href, icon: Icon, label }: { href: string | undefined, icon: React.ElementType, label: string }) {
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

function StarRating({ rating, totalStars = 5, className }: { rating: number, totalStars?: number, className?: string }) {
  const fullStars = Math.floor(rating);
  const halfStar = rating % 1 !== 0;
  const emptyStars = totalStars - fullStars - (halfStar ? 1 : 0);

  return (
      <div className={`flex items-center gap-0.5 text-yellow-500 ${className}`}>
          {[...Array(fullStars)].map((_, i) => <Star key={`full_${i}`} className="w-5 h-5 fill-current" />)}
          {/* Note: half star not implemented for this example */}
          {[...Array(emptyStars)].map((_, i) => <Star key={`empty_${i}`} className="w-5 h-5" />)}
      </div>
  )
}

const mockReviews = [
    {
        name: "Aarav Sharma",
        rating: 5,
        comment: "The best ethnic wear in the city! Quality is top-notch and the collection is beautiful.",
        date: "2 weeks ago"
    },
    {
        name: "Diya Patel",
        rating: 4,
        comment: "Great experience. The staff was very helpful. Would have loved to see more options in my size.",
        date: "a month ago"
    }
];

export default function DukaanProfile({ settings, isOwner }: { settings: Settings, isOwner: boolean }) {
  const avatarUrl = settings.avatar;

  return (
    <div className="mx-auto grid w-full max-w-4xl gap-6">
      <Card>
        <CardHeader className="items-start text-left flex-row gap-4">
            <Avatar className="h-24 w-24">
                {avatarUrl ? (
                <AvatarImage src={avatarUrl} alt="Dukaan Avatar" />
                ) : (
                <AvatarFallback>
                    <User className="h-12 w-12 text-muted-foreground" />
                </AvatarFallback>
                )}
            </Avatar>
            <div className='grid gap-1 flex-1'>
                <div className="flex items-center justify-between">
                    <CardTitle className="text-3xl">{settings.storeName}</CardTitle>
                    {isOwner && (
                        <Button variant="outline" size="sm" asChild>
                           <Link href="/dashboard/settings">
                             <Edit className="mr-2 h-4 w-4" /> Edit Profile
                           </Link>
                        </Button>
                    )}
                </div>
                <CardDescription className="text-base">{settings.storeTagline}</CardDescription>
                <div className="flex items-center gap-2 mt-1">
                    <p className='font-semibold text-foreground'>4.8</p>
                    <StarRating rating={4.8} />
                    <p className='text-muted-foreground'>(312 reviews)</p>
                </div>
            </div>
        </CardHeader>
        <CardContent className="grid gap-6">
            {!isOwner && (
                <div className='flex flex-wrap gap-2'>
                    <Button>
                        <MapPin className="mr-2" />
                        Directions
                    </Button>
                    <Button variant="secondary">
                        <Pencil className="mr-2" />
                        Write a Review
                    </Button>
                    <Button variant="secondary">
                        <Bookmark className="mr-2" />
                        Save
                    </Button>
                </div>
            )}
            
            <Separator />

            <div className="grid gap-2">
                <p className="text-muted-foreground">{settings.storeDescription}</p>
            </div>
            
            {settings.storeAddress && (
                <div className="grid gap-2">
                    <h3 className="text-lg font-semibold">Location & Hours</h3>
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="w-full md:w-1/2 h-48 bg-muted rounded-lg flex items-center justify-center overflow-hidden">
                           <Map address={settings.storeAddress} />
                        </div>
                        <div className='grid gap-1 text-muted-foreground'>
                             <p className="font-medium text-foreground">{settings.storeAddress}</p>
                             <p><span className='font-medium'>Today:</span> 10:00 AM - 9:00 PM</p>
                             <p><span className='font-medium'>Phone:</span> {settings.ownerPhone}</p>
                        </div>
                    </div>
                </div>
            )}

            <Separator />
            
            <div className="grid gap-4">
                <h3 className="text-lg font-semibold">Connect with us</h3>
                <div className="flex flex-wrap gap-2">
                    <SocialLink href={settings.websiteUrl} icon={Globe} label="Website" />
                    <SocialLink href={settings.instagramUrl} icon={Instagram} label="Instagram" />
                    <SocialLink href={settings.facebookUrl} icon={Facebook} label="Facebook" />
                    <SocialLink href={settings.twitterUrl} icon={Twitter} label="X (Twitter)" />
                </div>
            </div>

            <Separator />

            <div className="grid gap-4">
                <h3 className="text-lg font-semibold">Reviews</h3>
                {mockReviews.map((review, index) => (
                     <div key={index} className="grid gap-3">
                        <div className="flex items-center gap-2">
                            <Avatar className="h-8 w-8">
                                <AvatarFallback>{review.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-semibold">{review.name}</p>
                                <p className="text-xs text-muted-foreground">{review.date}</p>
                            </div>
                        </div>
                        <StarRating rating={review.rating} />
                        <p className="text-muted-foreground text-sm">{review.comment}</p>
                     </div>
                ))}
            </div>

        </CardContent>
      </Card>
    </div>
  );
}
