
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import AllOrderList from "@/components/admin/order-list-all";

export default function AllOrdersPage() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>All Platform Orders</CardTitle>
                <CardDescription>View and manage all orders across the platform.</CardDescription>
            </CardHeader>
            <CardContent>
                <AllOrderList />
            </CardContent>
        </Card>
    )
}
