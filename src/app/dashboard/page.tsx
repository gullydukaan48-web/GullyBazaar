
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ShoppingCart, Tag, IndianRupee, Loader2 } from "lucide-react"
import SalesChart from "@/components/dashboard/sales-chart";
import RecentOrders from "@/components/dashboard/recent-orders";
import { useAuth } from "@/context/auth-context";
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import type { Order, Promotion } from "@/lib/types";

export default function DashboardPage() {
  const { user } = useAuth();
  const { firestore } = useFirebase();

  const ordersQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, "orders"), where("dukaanId", "==", user.id));
  }, [user, firestore]);
  
  const promotionsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    // Assuming promotions are stored under the user's/dukaan's subcollection
    // If they are global, this query needs to be adjusted.
    // For now, this is a placeholder. A real app might have a different structure for promotions.
    return query(collection(firestore, "promotions"), where("dukaanId", "==", user.id));
  }, [user, firestore]);

  const { data: orders, isLoading: isLoadingOrders } = useCollection<Order>(ordersQuery);
  const { data: promotions, isLoading: isLoadingPromotions } = useCollection<Promotion>(promotionsQuery);
  
  const totalRevenue = orders?.reduce((acc, order) => acc + order.total, 0) || 0;
  const totalSales = orders?.length || 0;
  const activePromotions = promotions?.filter(p => p.status === 'active').length || 0;
  const avgOrderValue = totalSales > 0 ? totalRevenue / totalSales : 0;
  
  const isLoading = isLoadingOrders || isLoadingPromotions;

  return (
    <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Revenue
              </CardTitle>
              <IndianRupee className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : <div className="text-2xl font-bold">₹{totalRevenue.toLocaleString('en-IN')}</div>}
              <p className="text-xs text-muted-foreground">
                All-time revenue
              </p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sales</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
               {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : <div className="text-2xl font-bold">+{totalSales}</div>}
              <p className="text-xs text-muted-foreground">
                Total orders placed
              </p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Promotions</CardTitle>
              <Tag className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : <div className="text-2xl font-bold">{activePromotions}</div>}
              <p className="text-xs text-muted-foreground">
                Currently running
              </p>
            </CardContent>
        </Card>
         <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg. Order Value</CardTitle>
              <IndianRupee className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : <div className="text-2xl font-bold">₹{avgOrderValue.toFixed(2)}</div>}
              <p className="text-xs text-muted-foreground">
                Average across all sales
              </p>
            </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Sales Overview</CardTitle>
            <CardDescription>An overview of your monthly sales.</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <SalesChart />
          </CardContent>
        </Card>
        <RecentOrders />
      </div>
    </div>
  )
}
