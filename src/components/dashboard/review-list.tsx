

'use client';

"use client"

import * as React from "react"
import { Star, StarHalf, CircleDollarSign, Bot, Loader2, CornerDownRight } from "lucide-react"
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
import type { Review, ReviewReply } from "@/lib/types"
import { Textarea } from "../ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { generateCustomerResponse } from "@/ai/flows/generate-customer-response"
import { Separator } from "../ui/separator"
import { useAuth } from "@/context/auth-context"
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase"
import { collection, query, where } from "firebase/firestore"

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

function ReplyDialog({ 
    review, 
    onReply,
    replyType 
}: { 
    review: Review, 
    onReply: (reviewId: string, reply: ReviewReply) => void,
    replyType: 'public' | 'private'
}) {
    const [replyText, setReplyText] = React.useState("");
    const [isOpen, setIsOpen] = React.useState(false);
    const [isPending, startTransition] = React.useTransition();
    const { toast } = useToast();

    const handleGenerateResponse = () => {
        startTransition(async () => {
            try {
                const result = await generateCustomerResponse({
                    customerInquiry: review.comment,
                    productDetails: `Product: ${review.productName}, Rating: ${review.rating}/5`,
                    replyType: replyType,
                });
                setReplyText(result.response);
            } catch (error) {
                console.error(error);
                toast({
                    title: "Error",
                    description: "Failed to generate a response. Please try again.",
                    variant: "destructive",
                });
            }
        });
    }
    
    const handleSubmitReply = () => {
        if (!replyText.trim()) {
            toast({ title: "Reply cannot be empty.", variant: "destructive"});
            return;
        }
        const newReply: ReviewReply = {
            author: 'vendor',
            content: replyText,
            date: new Date().toLocaleDateString('en-CA'),
            type: replyType,
        };
        onReply(review.id, newReply);
        setIsOpen(false);
        setReplyText("");
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                    {replyType === 'public' ? "Reply" : "Reply Privately"}
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Reply to {review.customerName}</DialogTitle>
                    <DialogDescription>
                        {replyType === 'public' ? 'Your response will be publicly visible on the product page.' : 'Your response will be sent privately to the customer.'}
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label>Customer Comment:</Label>
                        <p className="text-sm text-muted-foreground p-3 bg-muted rounded-md">{review.comment}</p>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="reply-text">Your Response</Label>
                        <Textarea 
                            id="reply-text" 
                            value={replyText} 
                            onChange={(e) => setReplyText(e.target.value)} 
                            placeholder="Type your response here..."
                            className="min-h-32"
                        />
                    </div>
                    <Button onClick={handleGenerateResponse} variant="secondary" className="w-full sm:w-auto justify-self-start" disabled={isPending}>
                         {isPending ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Generating...
                            </>
                        ) : (
                            <>
                                <Bot className="mr-2 h-4 w-4" />
                                Generate with AI
                            </>
                        )}
                    </Button>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                    <Button onClick={handleSubmitReply}>Send Reply</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export default function ReviewList() {
    const { user } = useAuth();
    const { firestore } = useFirebase();

    // A real app would have a 'reviews' collection, probably as a subcollection of products.
    // For now, we simulate fetching reviews based on the dukaanId.
    const reviewsQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        // This is a simplified query. A real implementation might involve querying a 'reviews' 
        // collection where a 'dukaanId' field is present on each review document.
        return query(collection(firestore, 'reviews'), where('dukaanId', '==', user.id));
    }, [user, firestore]);

    const { data: initialReviews, isLoading } = useCollection<Review>(reviewsQuery);
    const [reviews, setReviews] = React.useState<Review[]>([]);

    React.useEffect(() => {
        if (initialReviews) {
            setReviews(initialReviews);
        }
    }, [initialReviews]);


    const avatars = PlaceHolderImages.filter(p => parseInt(p.id) >= 7);

    const handleOfferRefund = (reviewId: string, amount: number) => {
        setReviews(reviews.map(r => r.id === reviewId ? { ...r, refundStatus: 'offered', refundAmount: amount } : r))
    }

    const handleIgnore = (reviewId: string) => {
        setReviews(reviews.map(r => r.id === reviewId ? { ...r, refundStatus: 'ignored' } : r))
    }
    
    const handleReply = (reviewId: string, reply: ReviewReply) => {
        setReviews(reviews.map(r => 
            r.id === reviewId 
            ? { ...r, replies: [...(r.replies || []), reply] } 
            : r
        ))
    }
    
    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-12 w-12 animate-spin" />
            </div>
        )
    }

    if (reviews.length === 0) {
      return (
        <div className="text-center py-12 border-2 border-dashed rounded-lg">
            <h3 className="text-lg font-semibold">No Reviews Yet</h3>
            <p className="text-muted-foreground mt-2">When customers leave reviews, they will appear here.</p>
        </div>
      )
    }

    return (
        <div className="grid gap-6">
            {reviews.map((review, index) => {
                const avatar = avatars[index % avatars.length];
                const isEscalation = review.rating <= 3;
                const refundActionTaken = review.refundStatus && review.refundStatus !== 'none';
                const hasReplied = review.replies && review.replies.some(r => r.author === 'vendor');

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
                                    
                                    {review.replies && review.replies.map((reply, i) => (
                                        <div key={i} className="mt-4 ml-6 pl-4 border-l-2">
                                            <div className="flex items-center gap-2">
                                                <CornerDownRight className="h-4 w-4 text-muted-foreground" />
                                                <p className="font-semibold text-sm">Your Reply</p>
                                                <p className="text-xs text-muted-foreground">{reply.date}</p>
                                            </div>
                                            <p className="text-sm text-muted-foreground mt-1">{reply.content}</p>
                                        </div>
                                    ))}
                                    
                                    <div className="mt-4 flex gap-2">
                                        {isEscalation ? (
                                            <>
                                                <ReplyDialog review={review} onReply={handleReply} replyType="private" />
                                                {!refundActionTaken && <RefundDialog review={review} onOfferRefund={handleOfferRefund} />}
                                                {!refundActionTaken && <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => handleIgnore(review.id)}>Ignore</Button>}
                                            </>
                                        ) : (
                                            !hasReplied && <ReplyDialog review={review} onReply={handleReply} replyType="public" />
                                        )}
                                    </div>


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

                                </div>
                           </div>
                        </CardContent>
                    </Card>
                )
            })}
        </div>
    )
}
