

'use client';

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/context/auth-context"
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase"
import type { Order } from "@/lib/types"
import { collection, query, where, limit, orderBy } from "firebase/firestore"
import { Loader2 } from "lucide-react"

export default function RecentOrders() {
    const { user } = useAuth();
    const { firestore } = useFirebase();

    const recentOrdersQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(
            collection(firestore, 'orders'),
            where('dukaanId', '==', user.id),
            orderBy('date', 'desc'),
            limit(5)
        );
    }, [user, firestore]);

    const { data: orders, isLoading } = useCollection<Order>(recentOrdersQuery);
    
    const newOrdersCount = orders?.filter(o => o.status === 'placed' || o.status === 'confirmed').length || 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Orders</CardTitle>
        <CardDescription>You have {newOrdersCount} new orders this week.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-8">
        {isLoading && <div className="flex justify-center items-center h-32"><Loader2 className="h-8 w-8 animate-spin"/></div>}
        {!isLoading && orders && orders.length > 0 ? orders.map((order) => (
            <div key={order.id} className="flex items-center gap-4">
              <Avatar className="hidden h-9 w-9 sm:flex">
                <AvatarFallback>{order.customerName.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="grid gap-1">
                <p className="text-sm font-medium leading-none">{order.customerName}</p>
                <p className="text-sm text-muted-foreground">{order.id.slice(-6).toUpperCase()}</p>
              </div>
              <div className="ml-auto font-medium">+₹{order.total.toFixed(2)}</div>
            </div>
        )) : !isLoading && (
            <div className="text-center text-muted-foreground p-8">No recent orders.</div>
        )}
      </CardContent>
    </Card>
  )
}
