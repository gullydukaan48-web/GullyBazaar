"use client"

import * as React from "react"
import { Star, StarHalf } from "lucide-react"
import { reviews } from "@/lib/data"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import Image from "next/image"
import { PlaceHolderImages } from "@/lib/placeholder-images"
import { Separator } from "@/components/ui/separator"
import { Button } from "../ui/button"

function StarRating({ rating }: { rating: number }) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 !== 0;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);

    return (
        <div className="flex items-center gap-1 text-yellow-500">
            {[...Array(fullStars)].map((_, i) => <Star key={`full_${i}`} className="w-4 h-4 fill-current" />)}
            {halfStar && <StarHalf className="w-4 h-4 fill-current" />}
            {[...Array(emptyStars)].map((_, i) => <Star key={`empty_${i}`} className="w-4 h-4" />)}
        </div>
    )
}

export default function ReviewList() {
    const avatars = PlaceHolderImages.filter(p => parseInt(p.id) >= 7);

    return (
        <div className="grid gap-6">
            {reviews.map((review, index) => {
                const avatar = avatars[index % avatars.length];
                return (
                    <Card key={review.id}>
                        <CardContent className="p-4 grid gap-4">
                           <div className="flex items-start gap-4">
                                <Avatar className="hidden h-10 w-10 sm:flex">
                                     {avatar && <Image src={avatar.imageUrl} alt="Avatar" width={40} height={40} className="rounded-full" data-ai-hint={avatar.imageHint} />}
                                    <AvatarFallback>{review.customerName.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div className="grid gap-2 flex-1">
                                    <div className="flex items-center justify-between">
                                        <p className="font-semibold">{review.customerName}</p>
                                        <p className="text-sm text-muted-foreground">{review.date}</p>
                                    </div>
                                    <div className="flex items-center justify-between">
                                         <StarRating rating={review.rating} />
                                         <p className="text-sm text-muted-foreground font-medium">{review.productName}</p>
                                    </div>
                                    <p className="text-sm text-muted-foreground mt-2">{review.comment}</p>
                                     <div className="flex gap-2 mt-2">
                                        <Button variant="outline" size="sm">Reply</Button>
                                        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">Hide</Button>
                                    </div>
                                </div>
                           </div>
                        </CardContent>
                    </Card>
                )
            })}
        </div>
    )
}
