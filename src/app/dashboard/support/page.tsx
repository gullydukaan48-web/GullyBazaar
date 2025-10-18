
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import SupportForm from "@/components/dashboard/support-form";

export default function SupportPage() {
    return (
        <div className="mx-auto grid w-full max-w-4xl gap-4">
            <div className="flex flex-col items-start gap-2 mb-4">
                <h1 className="text-3xl font-bold tracking-tight">Customer Support AI</h1>
                <p className="text-muted-foreground">
                    Generate professional responses to customer inquiries using AI.
                </p>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Response Generator</CardTitle>
                    <CardDescription>
                        Enter the customer's message and relevant product details to generate a helpful response.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <SupportForm />
                </CardContent>
            </Card>
        </div>
    );
}
