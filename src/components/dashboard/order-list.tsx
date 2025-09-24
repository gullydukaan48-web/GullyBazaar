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
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { MoreHorizontal } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { orders as initialOrders } from "@/lib/data"
import type { Order } from "@/lib/types"

export default function OrderList() {
  const [orders, setOrders] = React.useState<Order[]>(initialOrders);

  const handleStatusChange = (orderId: string, newStatus: Order["status"]) => {
    setOrders(currentOrders => 
        currentOrders.map(order => 
            order.id === orderId ? { ...order, status: newStatus } : order
        )
    );
    // Here you would typically also make an API call to update the backend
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

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Customer</TableHead>
          <TableHead className="hidden md:table-cell">Date</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Amount</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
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
            <TableCell className="text-right">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <MoreHorizontal className="h-4 w-4" />
                    <span className="sr-only">Order Actions</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                  <DropdownMenuItem>View Details</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => handleStatusChange(order.id, 'confirmed')}>Mark as Confirmed</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleStatusChange(order.id, 'prepared')}>Mark as Prepared</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleStatusChange(order.id, 'out_for_delivery')}>Mark as Out for Delivery</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleStatusChange(order.id, 'delivered')}>Mark as Delivered</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
