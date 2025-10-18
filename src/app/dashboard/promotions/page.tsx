
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import PromotionList from "@/components/dashboard/promotion-list";

export default function PromotionsPage() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Promotions</CardTitle>
                <CardDescription>Manage your promotions and discounts.</CardDescription>
            </CardHeader>
            <CardContent>
                <PromotionList />
            </CardContent>
        </Card>
    );
}
