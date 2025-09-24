import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import OrderList from "@/components/dashboard/order-list";

export default function OrdersPage() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Orders</CardTitle>
                <CardDescription>Manage your orders and view their status.</CardDescription>
            </CardHeader>
            <CardContent>
                <OrderList />
            </CardContent>
        </Card>
    );
}
