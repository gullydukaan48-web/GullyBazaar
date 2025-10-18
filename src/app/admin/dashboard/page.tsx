
'use client';

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import type { Order, User } from "@/lib/types";
import { collection, query } from "firebase/firestore";
import { Users, Building, Package, IndianRupee } from "lucide-react";

export default function AdminDashboardPage() {
    const { firestore } = useFirebase();

    const usersQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'users')) : null, [firestore]);
    const ordersQuery = useMemoFirebase(() => firestore ? query(collection(firestore, 'orders')) : null, [firestore]);

    const { data: users } = useCollection<User>(usersQuery);
    const { data: orders } = useCollection<Order>(ordersQuery);

    const totalCustomers = users?.filter(u => u.type === 'customer').length || 0;
    const totalDukaans = users?.filter(u => u.type === 'dukaan').length || 0;
    const totalDelivery = users?.filter(u => u.type === 'delivery').length || 0;
    const totalOrders = orders?.length || 0;
    const totalRevenue = orders?.reduce((sum, order) => sum + order.total, 0) || 0;

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                    <IndianRupee className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">₹{totalRevenue.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">from {totalOrders} orders</p>
                </CardContent>
            </Card>
             <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                    <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{totalOrders}</div>
                    <p className="text-xs text-muted-foreground">across all dukaans</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{totalCustomers}</div>
                     <p className="text-xs text-muted-foreground">registered users</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Partners</CardTitle>
                    <Building className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{totalDukaans}</div>
                    <p className="text-xs text-muted-foreground">{totalDelivery} delivery partners</p>
                </CardContent>
            </Card>
        </div>
    )
}
