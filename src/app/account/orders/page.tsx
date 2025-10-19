
'use client';

import { useAuth } from '@/context/auth-context';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Package, Loader2, CheckCircle, CircleDot, Truck, ShoppingCart, User, MapPin, X, IndianRupee, CreditCard, CircleDotDashed } from 'lucide-react';
import React, { useMemo, useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import Invoice from '@/components/invoice';
import type { Order, StatusHistory, User as DeliveryUser } from '@/lib/types';
import { useSettings } from '@/context/settings-context';
import { useCart } from '@/context/cart-context';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, query, where, doc, onSnapshot, GeoPoint, limit } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import Map from '@/components/map';
import ChatDialog from '@/components/chat-dialog';

function LiveTrackingMap({ deliveryPartnerId }: { deliveryPartnerId: string }) {
    const { firestore } = useFirebase();
    const deliveryPartnerRef = useMemoFirebase(() => {
        if (!firestore || !deliveryPartnerId) return null;
        return doc(firestore, 'users', deliveryPartnerId);
    }, [firestore, deliveryPartnerId]);

    const { data: deliveryPartner, isLoading } = useDoc<DeliveryUser>(deliveryPartnerRef);

    if (isLoading) {
        return <div className="h-full flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    if (!deliveryPartner || !deliveryPartner.liveLocation) {
        return <div className="h-full flex items-center justify-center"><p>Waiting for delivery partner's location...</p></div>;
    }
    
    // In a real app, destination would be the customer's address geocoded.
    // For now, we'll simulate it. This requires geocoding to be robust.
    const destinationLatLng = { lat: deliveryPartner.liveLocation.latitude + 0.05, lng: deliveryPartner.liveLocation.longitude + 0.05 };

    return (
        <Map 
            deliveryAgentLocation={{ lat: deliveryPartner.liveLocation.latitude, lng: deliveryPartner.liveLocation.longitude }}
            destinationLocation={destinationLatLng}
        />
    )
}


function OrderActions({ order }: { order: Order }) {
    const { addVariantToCart } = useCart();
    const { updateOrderStatus } = useAuth();
    const { toast } = useToast();
    const { settings } = useSettings();

    const handleBuyAgain = () => {
        order.items.forEach(item => {
            addVariantToCart(
                { id: item.productId, title: item.title, description: '', category: '', images: [item.image], variants: [] },
                { id: item.variantId, price: item.price, mrp: item.mrp, stock: item.stock, size: item.size, color: item.color },
                item.quantity
            );
        });
        toast({
            title: "Items Added to Cart",
            description: "The items from your previous order have been added to your cart.",
        });
    }

    const handleCancelOrder = () => {
        updateOrderStatus(order.id, 'cancelled');
        toast({
            title: "Order Cancelled",
            description: `Your order #${order.id} has been cancelled.`,
        });
    }

    const canCancel = order.status === 'placed' || order.status === 'confirmed';

    return (
        <CardFooter className="flex justify-end gap-2">
            <ChatDialog orderId={order.id} />
            {order.status === 'out_for_delivery' && order.deliveryPartnerId && (
                <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="outline">Track Order</Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl p-0 h-[60vh]">
                        <DialogHeader className="p-6 pb-0">
                            <DialogTitle>Live Order Tracking</DialogTitle>
                            <DialogDescription>
                                Order #{order.id.slice(-6).toUpperCase()}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="h-full w-full">
                           <LiveTrackingMap deliveryPartnerId={order.deliveryPartnerId} />
                        </div>
                    </DialogContent>
                </Dialog>
            )}
            
            {order.status === 'delivered' && (
                <>
                    <Button variant="outline">Return/Exchange</Button>
                    <Button onClick={handleBuyAgain}>Buy Again</Button>
                </>
            )}

            {canCancel && (
                 <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive">Cancel Order</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure you want to cancel this order?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. You will be refunded according to our policy.
                        </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                        <AlertDialogCancel>Keep Order</AlertDialogCancel>
                        <AlertDialogAction onClick={handleCancelOrder}>Confirm Cancellation</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            )}

            {order.status !== 'cancelled' && (
                <Dialog>
                    <DialogTrigger asChild>
                        <Button variant={canCancel ? 'outline' : 'default'}>View Invoice</Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl p-0">
                        <Invoice order={order} settings={settings} />
                    </DialogContent>
                </Dialog>
            )}
       </CardFooter>
    );
}

const statusIcons = {
    placed: <ShoppingCart className="h-5 w-5" />,
    confirmed: <CheckCircle className="h-5 w-5" />,
    prepared: <Package className="h-5 w-5" />,
    out_for_delivery: <Truck className="h-5 w-5" />,
    delivered: <User className="h-5 w-5" />,
    cancelled: <X className="h-5 w-5 text-destructive" />,
    rejected: <X className="h-5 w-5 text-destructive" />,
};

const statusDescriptions = {
    placed: "Your order has been placed and is waiting for confirmation from the store.",
    confirmed: "The store has confirmed your order and will start preparing it soon.",
    prepared: "Your order is prepared and is waiting for a delivery partner to be assigned.",
    out_for_delivery: "A delivery partner has picked up your order and is on their way.",
    delivered: "Your order has been delivered.",
    cancelled: "Your order has been cancelled.",
    rejected: "The store has rejected your order. Any payment made will be refunded.",
};

const paymentMethodIcons = {
    cod: <IndianRupee className="h-4 w-4" />,
    card: <CreditCard className="h-4 w-4" />,
    upi: <CircleDotDashed className="h-4 w-4" />,
}

function OrderStatusTracker({ statusHistory, currentStatus }: { statusHistory: StatusHistory[], currentStatus: Order['status'] }) {
    const statuses: Order['status'][] = ['placed', 'confirmed', 'prepared', 'out_for_delivery', 'delivered'];
    const currentIndex = statuses.indexOf(currentStatus);
    
    if (currentStatus === 'cancelled' || currentStatus === 'rejected') {
        return <div className="text-center text-destructive font-semibold p-4">Order {currentStatus}</div>;
    }

    return (
        <div className="flex justify-between items-center py-4 px-2">
            <TooltipProvider>
            {statuses.map((status, index) => {
                const isActive = index <= currentIndex;
                const historyEntry = statusHistory.find(h => h.status === status);
                return (
                    <React.Fragment key={status}>
                        <Tooltip>
                            <TooltipTrigger>
                                <div className="flex flex-col items-center gap-2">
                                    <div className={cn(
                                        "h-10 w-10 rounded-full flex items-center justify-center text-muted-foreground bg-muted",
                                        isActive && "bg-primary text-primary-foreground"
                                    )}>
                                        {statusIcons[status]}
                                    </div>
                                    <p className={cn("text-xs text-muted-foreground", isActive && "text-primary font-semibold")}>
                                        {status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                    </p>
                                </div>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p className="max-w-xs">{statusDescriptions[status]}</p>
                                {historyEntry && <p className="text-xs text-muted-foreground mt-1">{new Date(historyEntry.timestamp).toLocaleString()}</p>}
                            </TooltipContent>
                        </Tooltip>
                        {index < statuses.length - 1 && (
                             <div className={cn("flex-1 h-1 bg-muted", isActive && currentIndex > index && "bg-primary")}></div>
                        )}
                    </React.Fragment>
                )
            })}
            </TooltipProvider>
        </div>
    );
}

function OrderCard({ order: initialOrder }: { order: Order }) {
    const { firestore } = useFirebase();
    const { toast } = useToast();
    const docRef = useMemoFirebase(() => firestore ? doc(firestore, 'orders', initialOrder.id) : null, [firestore, initialOrder.id]);
    const { data: order, isLoading } = useDoc<Order>(docRef);
    
    useEffect(() => {
        if (order && initialOrder.status !== order.status) {
            toast({
                title: 'Order Status Updated',
                description: `Order #${order.id.slice(-6).toUpperCase()} is now ${order.status.replace(/_/g, ' ')}.`,
            });
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [order, toast]);

    const displayOrder = order || initialOrder;

    if (isLoading && !order) {
        return (
            <Card className="min-h-[200px] flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </Card>
        )
    }

    return (
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                <div>
                    <CardTitle className="text-lg">Order #{displayOrder.id.slice(-6).toUpperCase()}</CardTitle>
                    <CardDescription>Placed on {new Date(displayOrder.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</CardDescription>
                </div>
                 <div className="flex items-center gap-4">
                    <Badge variant="secondary" className="capitalize flex items-center gap-2">
                        {paymentMethodIcons[displayOrder.paymentMethod]}
                        <span>{displayOrder.paymentMethod.toUpperCase()} - {displayOrder.paymentStatus}</span>
                    </Badge>
                    <Badge variant="secondary" className="capitalize">{displayOrder.status.replace(/_/g, ' ')}</Badge>
                    <span className="font-bold text-lg">₹{displayOrder.total.toFixed(2)}</span>
                </div>
            </div>
          </CardHeader>
          <CardContent>
            <OrderStatusTracker statusHistory={displayOrder.statusHistory} currentStatus={displayOrder.status} />
            <Accordion type="single" collapsible>
                <AccordionItem value="item-1">
                    <AccordionTrigger>View Items ({displayOrder.items.length})</AccordionTrigger>
                    <AccordionContent>
                        <div className="grid gap-4 pt-4">
                            {displayOrder.items.map(item => {
                                const placeholderImage = PlaceHolderImages.find(img => img.id === item.image);
                                const imageUrl = placeholderImage?.imageUrl || 'https://placehold.co/100x100';

                                return (
                                <div key={item.id} className="flex items-center gap-4">
                                    <div className="relative h-16 w-16 rounded-md overflow-hidden border">
                                        <Image src={imageUrl} alt={item.title} fill className="object-cover" />
                                    </div>
                                    <div className="flex-grow grid gap-0.5 text-sm">
                                        <h3 className="font-medium line-clamp-1">{item.title}</h3>
                                        <p className="text-muted-foreground">Qty: {item.quantity}</p>
                                    </div>
                                    <p className="font-medium text-sm">₹{(item.price * item.quantity).toFixed(2)}</p>
                                </div>
                                )
                            })}
                        </div>
                    </AccordionContent>
                </AccordionItem>
                 <AccordionItem value="item-2">
                    <AccordionTrigger>Shipping & Delivery Details</AccordionTrigger>
                    <AccordionContent>
                         <div className="grid md:grid-cols-2 gap-4 pt-4">
                            <div className="grid gap-1 text-sm text-muted-foreground">
                                <h4 className="font-semibold text-foreground mb-1">Shipping Address</h4>
                                <p className="font-semibold text-foreground">{displayOrder.shippingAddress.name}</p>
                                <p>{displayOrder.shippingAddress.address}</p>
                                <p>{displayOrder.shippingAddress.city}, {displayOrder.shippingAddress.pincode}</p>
                                <p>Phone: {displayOrder.shippingAddress.phone}</p>
                            </div>
                             <div className="grid gap-1 text-sm text-muted-foreground">
                                {displayOrder.deliveryPartnerName ? (
                                    <>
                                        <h4 className="font-semibold text-foreground mb-1">Delivery Partner</h4>
                                        <p>{displayOrder.deliveryPartnerName}</p>
                                    </>
                                ) : (
                                     <h4 className="font-semibold text-foreground mb-1">Delivery Partner</h4>
                                )}
                            </div>
                         </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
          </CardContent>
           <OrderActions order={displayOrder} />
        </Card>
    )
}

export default function OrdersPage() {
  const { user } = useAuth();
  const { firestore } = useFirebase();
  const { settings } = useSettings();

  const ordersQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
        collection(firestore, "orders"), 
        where("customerId", "==", user.id), 
        limit(50)
    );
  }, [firestore, user]);

  const { data: orders, isLoading } = useCollection<Order>(ordersQuery);

  if (isLoading) {
    return (
        <div className="text-center py-12">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" />
          <h2 className="mt-4 text-xl font-semibold">Loading Your Orders</h2>
        </div>
    )
  }

  if (!orders || orders.length === 0) {
    return (
        <div className="text-center py-12 border-2 border-dashed rounded-lg">
          <Package className="mx-auto h-16 w-16 text-muted-foreground" />
          <h2 className="mt-4 text-xl font-semibold">No Orders Yet</h2>
          <p className="mt-2 text-muted-foreground">You haven't placed any orders with us yet.</p>
          <Button variant="link" asChild className="mt-4">
            <Link href="/">Start Shopping</Link>
          </Button>
        </div>
    )
  }
  
  const sortedOrders = orders.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());


  return (
    <div className="grid gap-6">
       <h1 className="text-2xl font-bold">My Orders</h1>
      {sortedOrders.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
    </div>
  );
}

    