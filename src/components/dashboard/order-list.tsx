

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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, Loader2, Check, X, Truck, MessageSquare } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { Order } from "@/lib/types"
import { cn } from "@/lib/utils"
import { useAuth } from "@/context/auth-context"
import { useFirebase, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query, where, doc, updateDoc, arrayUnion, limit } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import ChatDialog from "../chat-dialog"

export default function OrderList() {
  const { user } = useAuth();
  const { firestore } = useFirebase();
  const { toast } = useToast();

  const ordersQuery = useMemoFirebase(() => {
    if (!firestore || !user || !user.id) return null;
    return query(collection(firestore, "orders"), where("dukaanId", "==", user.id), limit(50));
  }, [firestore, user]);

  const { data: orders, isLoading } = useCollection<Order>(ordersQuery);

  const handleStatusChange = async (orderId: string, newStatus: Order["status"]) => {
    if (!firestore) return;
    const orderRef = doc(firestore, "orders", orderId);
    
    const updateData: any = { 
        status: newStatus,
        statusHistory: arrayUnion({ status: newStatus, timestamp: new Date().toISOString() })
    };

    if (newStatus === 'prepared') {
        updateData.isAvailable = true;
    }

    try {
        await updateDoc(orderRef, updateData);
        toast({
            title: "Order Updated",
            description: `Order #${orderId.slice(-6).toUpperCase()} has been marked as ${newStatus.replace(/_/g, ' ')}.`,
        });
    } catch (error) {
        console.error("Error updating order status:", error);
        toast({
            title: "Error",
            description: "Failed to update order status.",
            variant: "destructive"
        });
    }
  };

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

  if (isLoading) {
    return <div className="flex justify-center items-center h-48"><Loader2 className="h-8 w-8 animate-spin" /></div>
  }
  
  const sortedOrders = orders?.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Customer</TableHead>
          <TableHead className="hidden md:table-cell">Date</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Amount</TableHead>
          <TableHead className="text-center">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sortedOrders && sortedOrders.length > 0 ? sortedOrders.map((order) => (
          <TableRow key={order.id} className={cn(order.status === 'placed' && 'bg-primary/10')}>
            <TableCell>
              <div className="font-medium">{order.customerName}</div>
              <div className="hidden text-sm text-muted-foreground md:inline">
                ID: {order.customerId.slice(0, 7)}...
              </div>
            </TableCell>
            <TableCell className="hidden md:table-cell">
              {new Date(order.date).toLocaleDateString()}
            </TableCell>
            <TableCell>
              <Badge variant={getStatusBadgeVariant(order.status)} className={cn('capitalize', order.status === 'delivered' ? 'bg-green-500/80 hover:bg-green-600/80' : '')}>
                {order.status.replace(/_/g, ' ')}
              </Badge>
            </TableCell>
            <TableCell className="text-right">₹{order.total.toFixed(2)}</TableCell>
            <TableCell className="text-center">
              {order.status === 'placed' ? (
                <div className="flex justify-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleStatusChange(order.id, 'rejected')} className="text-destructive hover:border-destructive/80 hover:text-destructive">
                        <X className="mr-2 h-4 w-4" /> Reject
                    </Button>
                    <Button size="sm" onClick={() => handleStatusChange(order.id, 'confirmed')}>
                        <Check className="mr-2 h-4 w-4" /> Accept
                    </Button>
                </div>
              ) : order.status === 'confirmed' ? (
                 <Button size="sm" onClick={() => handleStatusChange(order.id, 'prepared')}>
                    Mark as Prepared
                </Button>
              ) : (
                <div className="flex justify-center items-center gap-2">
                    <ChatDialog orderId={order.id} />
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" disabled={order.status === 'cancelled' || order.status === 'rejected' || order.status === 'delivered'}>
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Order Actions</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>View Details</DropdownMenuItem>
                        {order.status === 'prepared' && (
                            <DropdownMenuItem disabled>
                                <Truck className="mr-2 h-4 w-4" />
                                Awaiting Delivery Partner
                            </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                </div>
              )}
            </TableCell>
          </TableRow>
        )) : (
          <TableRow>
            <TableCell colSpan={5} className="h-24 text-center">
              No orders found.
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
