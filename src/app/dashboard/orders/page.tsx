
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import OrderList from "@/components/dashboard/order-list";

export default function OrdersPage() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Orders</CardTitle>
                <CardDescription>View and manage your incoming orders.</CardDescription>
            </CardHeader>
            <CardContent>
                <OrderList />
            </CardContent>
        </Card>
    )
}
