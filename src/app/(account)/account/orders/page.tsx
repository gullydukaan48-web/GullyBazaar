

'use client';

import { useAuth, useFirebase } from '@/context/auth-context';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Package, Loader2 } from 'lucide-react';
import React, { useMemo } from 'react';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import Invoice from '@/components/invoice';
import type { Order } from '@/lib/types';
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
import { useCollection } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';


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
            {order.status === 'out_for_delivery' && <Button variant="outline">Track Order</Button>}
            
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


function OrderCard({ order, settings }: { order: Order, settings: any }) {
    return (
        <Card>
          <CardHeader>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                <div>
                    <CardTitle className="text-lg">Order #{order.id.slice(-6).toUpperCase()}</CardTitle>
                    <CardDescription>Placed on {new Date(order.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</CardDescription>
                </div>
                 <div className="flex items-center gap-4">
                    <Badge variant="secondary" className="capitalize">{order.status.replace(/_/g, ' ')}</Badge>
                    <span className="font-bold text-lg">₹{order.total.toFixed(2)}</span>
                </div>
            </div>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible>
                <AccordionItem value="item-1">
                    <AccordionTrigger>View Items ({order.items.length})</AccordionTrigger>
                    <AccordionContent>
                        <div className="grid gap-4 pt-4">
                            {order.items.map(item => {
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
                    <AccordionTrigger>Shipping Details</AccordionTrigger>
                    <AccordionContent>
                         <div className="grid gap-1 text-sm text-muted-foreground pt-4">
                            <p className="font-semibold text-foreground">{order.shippingAddress.name}</p>
                            <p>{order.shippingAddress.address}</p>
                            <p>{order.shippingAddress.city}, {order.shippingAddress.pincode}</p>
                            <p>Phone: {order.shippingAddress.phone}</p>
                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
          </CardContent>
           <OrderActions order={order} />
        </Card>
    )
}

export default function OrdersPage() {
  const { user } = useAuth();
  const { firestore } = useFirebase();
  const { settings } = useSettings();

  const ordersQuery = useMemo(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, "orders"), where("customerId", "==", user.id));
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
        <OrderCard key={order.id} order={order} settings={settings} />
      ))}
    </div>
  );
}
