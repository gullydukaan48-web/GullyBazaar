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
import { MoreHorizontal } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { orders as initialOrders } from "@/lib/data"
import type { Order } from "@/lib/types"
import { cn } from "@/lib/utils"

export default function OrderList() {
  const [orders, setOrders] = React.useState<Order[]>(initialOrders);
  const [openMenus, setOpenMenus] = React.useState<Record<string, boolean>>({});

  const handleStatusChange = (orderId: string, newStatus: Order["status"]) => {
    setOrders(currentOrders => 
        currentOrders.map(order => 
            order.id === orderId ? { ...order, status: newStatus } : order
        )
    );
    setOpenMenus(prev => ({ ...prev, [orderId]: false }));
  };

  const getStatusBadgeVariant = (status: Order["status"]): "default" | "destructive" | "secondary" | "outline" => {
    switch (status) {
      case 'delivered':
        return 'default';
      case 'cancelled':
        return 'destructive';
      case 'out_for_delivery':
      case 'confirmed':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const handleMenuOpenChange = (orderId: string, open: boolean) => {
    setOpenMenus(prev => ({ ...prev, [orderId]: open }));
  }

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
        {orders.map((order) => (
          <TableRow key={order.id} className={cn(order.status === 'placed' && 'bg-accent/50')}>
            <TableCell>
              <div className="font-medium">{order.customerName}</div>
              <div className="hidden text-sm text-muted-foreground md:inline">
                {order.customerEmail}
              </div>
            </TableCell>
            <TableCell className="hidden md:table-cell">
              {new Date(order.date).toLocaleDateString()}
            </TableCell>
            <TableCell>
              <Badge variant={getStatusBadgeVariant(order.status)} className="capitalize">
                {order.status.replace(/_/g, ' ')}
              </Badge>
            </TableCell>
            <TableCell className="text-right">₹{order.total.toFixed(2)}</TableCell>
            <TableCell className="text-center">
              {order.status === 'placed' ? (
                <div className="flex justify-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleStatusChange(order.id, 'cancelled')} className="text-destructive hover:border-destructive/80 hover:text-destructive">Reject</Button>
                    <Button size="sm" onClick={() => handleStatusChange(order.id, 'confirmed')}>Accept</Button>
                </div>
              ) : (
                <DropdownMenu open={openMenus[order.id]} onOpenChange={(open) => handleMenuOpenChange(order.id, open)}>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                      <span className="sr-only">Order Actions</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => setOpenMenus(prev => ({ ...prev, [order.id]: false }))}>View Details</DropdownMenuItem>
                    {order.status === 'confirmed' && (
                        <DropdownMenuItem onSelect={() => handleStatusChange(order.id, 'prepared')}>Mark as Prepared</DropdownMenuItem>
                    )}
                    {order.status === 'prepared' && (
                        <DropdownMenuItem onSelect={() => handleStatusChange(order.id, 'out_for_delivery')}>Mark as Out for Delivery</DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
