

'use client';

import React, { useMemo } from 'react';
import { useAuth } from '@/context/auth-context';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, doc, updateDoc, arrayUnion } from 'firebase/firestore';
import type { Order } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Bike } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

function OrderCard({ order, onStatusChange }: { order: Order; onStatusChange: (orderId: string, status: Order['status'], extra?: object) => void }) {
  const { user } = useAuth();
  
  const handleAccept = () => {
    // When accepting, we set the delivery partner ID, name, and mark as unavailable
    onStatusChange(order.id, 'out_for_delivery', { 
        deliveryPartnerId: user?.id, 
        deliveryPartnerName: user?.name,
        isAvailable: false,
    });
  };
  
  const handleDeliver = () => {
    onStatusChange(order.id, 'delivered');
  };

  const isJobAvailable = order.isAvailable === true && !order.deliveryPartnerId;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Order #{order.id.slice(-6).toUpperCase()}</CardTitle>
        <CardDescription>From: {order.customerName}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-1">
            <p className="font-semibold">Shipping Address:</p>
            <p>{order.shippingAddress.name}</p>
            <p>{order.shippingAddress.address}, {order.shippingAddress.city}, {order.shippingAddress.pincode}</p>
            <p>Phone: {order.shippingAddress.phone}</p>
        </div>
      </CardContent>
      <CardFooter className="flex justify-end">
        {isJobAvailable && <Button onClick={handleAccept}>Accept Job</Button>}
        {order.status === 'out_for_delivery' && order.deliveryPartnerId === user?.id && <Button onClick={handleDeliver}>Mark as Delivered</Button>}
      </CardFooter>
    </Card>
  );
}

export default function DeliveryPage() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { firestore } = useFirebase();
  const { toast } = useToast();

  const availableJobsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    // This query is now more specific. A security rule can be written to allow reads for any 'delivery' user
    // on documents where `status` is 'prepared'.
    return query(
      collection(firestore, 'orders'),
      where('status', '==', 'prepared')
    );
  }, [firestore]);

  // Query for jobs assigned to the current delivery partner (this is secure)
  const myJobsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
        collection(firestore, 'orders'),
        where('deliveryPartnerId', '==', user.id),
        where('status', '==', 'out_for_delivery')
    );
  }, [firestore, user]);
  
  const { data: preparedJobs, isLoading: isLoadingAvailable } = useCollection<Order>(availableJobsQuery);
  const { data: myJobs, isLoading: isLoadingMine } = useCollection<Order>(myJobsQuery);

  // Client-side filter to ensure jobs aren't already taken
  const availableJobs = useMemo(() => {
    return preparedJobs?.filter(job => job.isAvailable && !job.deliveryPartnerId) || [];
  }, [preparedJobs]);


  const handleStatusChange = async (orderId: string, newStatus: Order['status'], extra: object = {}) => {
      if (!firestore) return;
      const orderRef = doc(firestore, "orders", orderId);
      try {
          await updateDoc(orderRef, { 
              status: newStatus,
              statusHistory: arrayUnion({ status: newStatus, timestamp: new Date().toISOString() }),
              ...extra,
          });
          toast({
              title: "Order Updated",
              description: `Order #${orderId.slice(-6).toUpperCase()} status changed to ${newStatus.replace(/_/g, ' ')}.`,
          });
      } catch (error) {
          console.error("Error updating order status:", error);
          toast({ title: "Error updating status", variant: "destructive" });
      }
  };


  if (isAuthLoading || isLoadingAvailable || isLoadingMine) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="grid gap-6">
        <div className="flex items-center gap-4">
            <Bike className="h-8 w-8" />
            <h1 className="text-2xl font-bold">Welcome, {user?.name}</h1>
        </div>
       
        <Tabs defaultValue="available" className="w-full">
            <TabsList>
                <TabsTrigger value="available">Available Jobs ({availableJobs?.length || 0})</TabsTrigger>
                <TabsTrigger value="my-jobs">My Active Jobs ({myJobs?.length || 0})</TabsTrigger>
            </TabsList>
            <TabsContent value="available">
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {availableJobs && availableJobs.length > 0 ? (
                        availableJobs.map(order => <OrderCard key={order.id} order={order} onStatusChange={handleStatusChange} />)
                    ) : (
                        <Card className="col-span-full">
                            <CardContent className="p-6 text-center text-muted-foreground">
                                No new delivery jobs available right now. Check back soon!
                            </CardContent>
                        </Card>
                    )}
                </div>
            </TabsContent>
            <TabsContent value="my-jobs">
                 <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {myJobs && myJobs.length > 0 ? (
                        myJobs.map(order => <OrderCard key={order.id} order={order} onStatusChange={handleStatusChange} />)
                    ) : (
                        <Card className="col-span-full">
                            <CardContent className="p-6 text-center text-muted-foreground">
                                You have no active deliveries.
                            </CardContent>
                        </Card>
                    )}
                </div>
            </TabsContent>
        </Tabs>
    </div>
  );
}
