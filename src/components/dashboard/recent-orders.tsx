import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { orders } from "@/lib/data"
import { PlaceHolderImages } from "@/lib/placeholder-images"
import Image from "next/image"

export default function RecentOrders() {
    const avatars = PlaceHolderImages.filter(p => parseInt(p.id) >= 6);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Orders</CardTitle>
        <CardDescription>You have {orders.filter(o => o.status === 'placed' || o.status === 'confirmed').length} new orders this week.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-8">
        {orders.slice(0, 5).map((order, index) => {
            const avatar = avatars[index % avatars.length];
            return (
                <div key={order.id} className="flex items-center gap-4">
                  <Avatar className="hidden h-9 w-9 sm:flex">
                    {avatar && <Image src={avatar.imageUrl} alt="Avatar" width={36} height={36} className="rounded-full" data-ai-hint={avatar.imageHint} />}
                    <AvatarFallback>{order.customerName.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="grid gap-1">
                    <p className="text-sm font-medium leading-none">{order.customerName}</p>
                    <p className="text-sm text-muted-foreground">{order.customerEmail}</p>
                  </div>
                  <div className="ml-auto font-medium">+${order.total.toFixed(2)}</div>
                </div>
            )
        })}
      </CardContent>
    </Card>
  )
}
