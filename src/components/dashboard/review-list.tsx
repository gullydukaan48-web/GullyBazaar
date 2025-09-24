"use client"

import * as React from "react"
import { Star, StarHalf, CircleDollarSign } from "lucide-react"
import { reviews as initialReviews } from "@/lib/data"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import Image from "next/image"
import { PlaceHolderImages } from "@/lib/placeholder-images"
import { Button } from "../ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "../ui/badge"
import type { Review } from "@/lib/types"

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

function RefundDialog({ review, onOfferRefund }: { review: Review, onOfferRefund: (reviewId: string, amount: number) => void }) {
    const [amount, setAmount] = React.useState(0);
    const [isOpen, setIsOpen] = React.useState(false);

    const handleOffer = () => {
        onOfferRefund(review.id, amount);
        setIsOpen(false);
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">Offer Refund</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Offer Refund for Order {review.orderId}</DialogTitle>
                    <DialogDescription>
                        Enter the amount you'd like to refund to {review.customerName} for their purchase of {review.productName}.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="refund-amount" className="text-right">
                            Amount (₹)
                        </Label>
                        <Input
                            id="refund-amount"
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(Number(e.target.value))}
                            className="col-span-3"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                    <Button onClick={handleOffer}>Offer Refund</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export default function ReviewList() {
    const [reviews, setReviews] = React.useState<Review[]>(initialReviews)
    const avatars = PlaceHolderImages.filter(p => parseInt(p.id) >= 7);

    const handleOfferRefund = (reviewId: string, amount: number) => {
        setReviews(reviews.map(r => r.id === reviewId ? { ...r, refundStatus: 'offered', refundAmount: amount } : r))
    }

    const handleIgnore = (reviewId: string) => {
        setReviews(reviews.map(r => r.id === reviewId ? { ...r, refundStatus: 'ignored' } : r))
    }

    return (
        <div className="grid gap-6">
            {reviews.map((review, index) => {
                const avatar = avatars[index % avatars.length];
                const isEscalation = review.rating <= 3;
                const refundActionTaken = review.refundStatus && review.refundStatus !== 'none';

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
                                    
                                    {isEscalation && !refundActionTaken && (
                                        <div className="flex gap-2 mt-2">
                                            <RefundDialog review={review} onOfferRefund={handleOfferRefund} />
                                            <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => handleIgnore(review.id)}>Ignore</Button>
                                        </div>
                                    )}

                                    {refundActionTaken && (
                                        <div className="mt-2">
                                            {review.refundStatus === 'offered' && (
                                                <Badge variant="secondary" className="flex items-center gap-2">
                                                    <CircleDollarSign className="h-4 w-4" />
                                                    <span>Refund of ₹{review.refundAmount?.toFixed(2)} offered</span>
                                                </Badge>
                                            )}
                                            {review.refundStatus === 'ignored' && (
                                                 <Badge variant="outline">Escalation Ignored</Badge>
                                            )}
                                            {review.refundStatus === 'processed' && (
                                                 <Badge>Refund Processed</Badge>
                                            )}
                                        </div>
                                    )}
                                    
                                    {!isEscalation && (
                                        <div className="flex gap-2 mt-2">
                                            <Button variant="outline" size="sm">Reply</Button>
                                        </div>
                                    )}
                                </div>
                           </div>
                        </CardContent>
                    </Card>
                )
            })}
        </div>
    )
}
