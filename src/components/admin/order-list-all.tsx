

"use client"

import * as React from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { Order, User } from "@/lib/types"
import { cn } from "@/lib/utils"
import { useFirebase, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query, limit, where } from "firebase/firestore"
import { useMemo } from "react"
import { useAuth } from "@/context/auth-context"

export default function AllOrderList() {
  const { firestore } = useFirebase();
  const { user } = useAuth(); // Get the current user to check their role

  const ordersQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    
    // THIS IS THE CRITICAL FIX: Only construct the query if the user is an admin.
    // For any other user type, this component should not attempt to fetch all orders.
    if (user.type === 'admin') {
      return query(collection(firestore, "orders"), limit(50));
    }
    
    // For non-admin users, return null to prevent any query from running.
    return null;

  }, [firestore, user]);

  const { data: orders, isLoading } = useCollection<Order>(ordersQuery);

  const getStatusBadgeVariant = (status: Order["status"]): "default" | "destructive" | "secondary" | "outline" => {
    switch (status) {
      case 'delivered':
        return 'default';
      case 'cancelled':
      case 'rejected':
        return 'destructive';
      case 'out_for_delivery':
      case 'confirmed':
      case 'prepared':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  // If the user is not an admin and the query is correctly set to null, we can show a message.
  if (user && user.type !== 'admin') {
      return (
        <div className="text-center text-muted-foreground p-8">
            You do not have permission to view all platform orders.
        </div>
      )
  }

  if (isLoading) {
    return <div className="flex justify-center items-center h-48"><Loader2 className="h-8 w-8 animate-spin" /></div>
  }
  
  const sortedOrders = orders?.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Order ID</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead>Dukaan</TableHead>
          <TableHead className="hidden md:table-cell">Date</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sortedOrders && sortedOrders.length > 0 ? sortedOrders.map((order) => (
          <TableRow key={order.id}>
            <TableCell className="font-medium">{order.id.slice(-6).toUpperCase()}</TableCell>
            <TableCell>{order.customerName}</TableCell>
            <TableCell>{order.dukaanId.slice(0, 8)}...</TableCell>
            <TableCell className="hidden md:table-cell">
              {new Date(order.date).toLocaleDateString()}
            </TableCell>
            <TableCell>
              <Badge variant={getStatusBadgeVariant(order.status)} className={cn('capitalize', order.status === 'delivered' ? 'bg-green-500/80 hover:bg-green-600/80' : '')}>
                {order.status.replace(/_/g, ' ')}
              </Badge>
            </TableCell>
            <TableCell className="text-right">₹{order.total.toFixed(2)}</TableCell>
          </TableRow>
        )) : (
            <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                    No orders found.
                </TableCell>
            </TableRow>
        )}
      </TableBody>
    </Table>
  );
}



