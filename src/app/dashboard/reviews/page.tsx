
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import ReviewList from "@/components/dashboard/review-list";

export default function ReviewsPage() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Customer Reviews</CardTitle>
                <CardDescription>View and manage your customer feedback.</CardDescription>
            </CardHeader>
            <CardContent>
                <ReviewList />
            </CardContent>
        </Card>
    );
}
