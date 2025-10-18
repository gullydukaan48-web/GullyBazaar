
'use client';

import React, { useMemo, useEffect, useState } from 'react';
import { useAuth } from '@/context/auth-context';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, doc, updateDoc, arrayUnion, GeoPoint, addDoc } from 'firebase/firestore';
import type { Order, User } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Bike, MapPin } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import Map from '@/components/map';
import ChatDialog from '@/components/chat-dialog';

function AvailableJobCard({ order, onAccept }: { order: Order; onAccept: (orderId: string) => void }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Order #{order.id.slice(-6).toUpperCase()}</CardTitle>
        <CardDescription>From Dukaan: {order.dukaanId.slice(0, 8)}...</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-2">
            <div>
              <p className="font-semibold text-sm">Pickup From:</p>
              {/* In a real app, you would fetch and display the dukaan's address */}
              <p className="text-sm text-muted-foreground">Dukaan Address for order {order.dukaanId}</p>
            </div>
            <div>
              <p className="font-semibold text-sm">Deliver To:</p>
              <p className="text-sm text-muted-foreground">{order.shippingAddress.address}, {order.shippingAddress.city}</p>
            </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={() => onAccept(order.id)}>Accept Job</Button>
      </CardFooter>
    </Card>
  )
}


function ActiveJobCard({ order, onStatusChange }: { order: Order; onStatusChange: (orderId: string, status: Order['status'], extra?: object) => void }) {
  const { user } = useAuth();
  
  const handleDeliver = () => {
    onStatusChange(order.id, 'delivered');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Order #{order.id.slice(-6).toUpperCase()}</CardTitle>
        <CardDescription>To: {order.shippingAddress.name}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-1">
            <p className="font-semibold flex items-center gap-2"><MapPin className="h-4 w-4"/>Shipping Address:</p>
            <p>{order.shippingAddress.address}, {order.shippingAddress.city}, {order.shippingAddress.pincode}</p>
            <p>Phone: {order.shippingAddress.phone}</p>
        </div>
        <div className="h-48 w-full rounded-lg overflow-hidden border">
           <Map address={`${order.shippingAddress.address}, ${order.shippingAddress.city}, ${order.shippingAddress.pincode}`} />
        </div>
      </CardContent>
      <CardFooter className="flex justify-end gap-2">
        <ChatDialog orderId={order.id} />
        {order.status === 'out_for_delivery' && order.deliveryPartnerId === user?.id && <Button onClick={handleDeliver}>Mark as Delivered</Button>}
      </CardFooter>
    </Card>
  );
}

export default function DeliveryPage() {
  const { user, updateUser, isLoading: isAuthLoading } = useAuth();
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [isAvailable, setIsAvailable] = useState(user?.isAvailable || false);

  // --- Real-time Location Tracking ---
  useEffect(() => {
    let watchId: number | null = null;

    const updateLocationInFirestore = async (position: GeolocationPosition) => {
        if (!firestore || !user) return;
        const { latitude, longitude } = position.coords;
        const geoPoint = new GeoPoint(latitude, longitude);
        await updateUser({ liveLocation: geoPoint });
    }

    if (isAvailable && navigator.geolocation) {
      // Get initial position
      navigator.geolocation.getCurrentPosition(updateLocationInFirestore, 
        (error) => console.error("Error getting initial location:", error),
        { enableHighAccuracy: true }
      );
      // Watch for subsequent position changes
      watchId = navigator.geolocation.watchPosition(updateLocationInFirestore, 
        (error) => console.error("Error watching location:", error),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }

    return () => {
      // Cleanup: stop watching location when component unmounts or user becomes unavailable
      if (watchId) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [isAvailable, firestore, user, updateUser]);

  const handleAvailabilityChange = (checked: boolean) => {
    setIsAvailable(checked);
    if (user) {
        updateUser({ isAvailable: checked });
    }
  }


  // --- Data Fetching ---
  const myJobsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
        collection(firestore, 'orders'),
        where('deliveryPartnerId', '==', user.id),
        where('status', 'in', ['out_for_delivery', 'prepared']) // Show jobs you've accepted but not yet delivered
    );
  }, [firestore, user]);
  
  const availableJobsQuery = useMemoFirebase(() => {
    if (!firestore || !user || !isAvailable) return null;
    // This query is a simplification. A real app would query based on rider's current location, zone, etc.
    return query(
        collection(firestore, 'orders'),
        where('status', '==', 'prepared'),
        where('isAvailable', '==', true) // Dukaan marks order as ready and available for pickup
    );
  }, [firestore, user, isAvailable]);

  const { data: myJobs, isLoading: isLoadingMine } = useCollection<Order>(myJobsQuery);
  const { data: availableJobs, isLoading: isLoadingAvailable } = useCollection<Order>(availableJobsQuery);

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

          // If delivered, create notification for customer
          if (newStatus === 'delivered') {
              const order = myJobs?.find(o => o.id === orderId);
              if (order) {
                  const notification = {
                      userId: order.customerId,
                      title: 'Order Delivered!',
                      body: `Your order #${order.id.slice(-6).toUpperCase()} has been delivered.`,
                      createdAt: new Date().toISOString(),
                      read: false,
                      link: `/account/orders`,
                  };
                  await addDoc(collection(firestore, 'users', order.customerId, 'notifications'), notification);
                  // Update hasUnreadNotifications flag for the customer
                  await updateDoc(doc(firestore, 'users', order.customerId), { hasUnreadNotifications: true });
              }
          }

      } catch (error) {
          console.error("Error updating order status:", error);
          toast({ title: "Error updating status", variant: "destructive" });
      }
  };

  const handleAcceptJob = async (orderId: string) => {
    if (!user) return;
    await handleStatusChange(orderId, 'out_for_delivery', {
      deliveryPartnerId: user.id,
      deliveryPartnerName: user.name, // Denormalize for easy display
      isAvailable: false, // Job is no longer available for others
    });
  }


  if (isAuthLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  const isLoading = isLoadingMine || isLoadingAvailable;

  return (
    <div className="grid gap-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
                <Bike className="h-8 w-8" />
                <h1 className="text-2xl font-bold">Welcome, {user?.name}</h1>
            </div>
            <div className="flex items-center space-x-2">
                <Switch id="availability" checked={isAvailable} onCheckedChange={handleAvailabilityChange} />
                <Label htmlFor="availability" className="font-semibold">{isAvailable ? "You are Online" : "You are Offline"}</Label>
            </div>
        </div>
       
        <Tabs defaultValue="my-jobs" className="w-full">
            <TabsList>
                <TabsTrigger value="available">Available Jobs ({availableJobs?.length || 0})</TabsTrigger>
                <TabsTrigger value="my-jobs">My Active Jobs ({myJobs?.length || 0})</TabsTrigger>
            </TabsList>
            <TabsContent value="available">
                 <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {isLoading && <Card className="col-span-full h-48 flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin"/></Card>}
                    {!isLoading && availableJobs && availableJobs.length > 0 ? (
                        availableJobs.map(order => <AvailableJobCard key={order.id} order={order} onAccept={handleAcceptJob} />)
                    ) : !isLoading && (
                        <Card className="col-span-full">
                            <CardContent className="p-6 text-center text-muted-foreground">
                                No available jobs in your area right now.
                            </CardContent>
                        </Card>
                    )}
                </div>
            </TabsContent>
            <TabsContent value="my-jobs">
                 <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {isLoading && <Card className="col-span-full h-48 flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin"/></Card>}
                    {!isLoading && myJobs && myJobs.length > 0 ? (
                        myJobs.map(order => <ActiveJobCard key={order.id} order={order} onStatusChange={handleStatusChange} />)
                    ) : !isLoading && (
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
    
