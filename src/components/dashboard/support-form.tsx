

'use client';

"use client"

import { generateCustomerResponse } from "@/ai/flows/generate-customer-response";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Bot, Loader2 } from "lucide-react";
import React, { useState, useTransition } from "react";
import { Card, CardContent } from "../ui/card";

export default function SupportForm() {
    const [customerInquiry, setCustomerInquiry] = useState("");
    const [productDetails, setProductDetails] = useState("");
    const [generatedResponse, setGeneratedResponse] = useState("");
    const [isPending, startTransition] = useTransition();
    const { toast } = useToast();

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!customerInquiry || !productDetails) {
            toast({
                title: "Missing Information",
                description: "Please provide both a customer inquiry and product details.",
                variant: "destructive",
            });
            return;
        }

        startTransition(async () => {
            try {
                const result = await generateCustomerResponse({
                    customerInquiry,
                    productDetails,
                });
                setGeneratedResponse(result.response);
            } catch (error) {
                console.error(error);
                toast({
                    title: "Error",
                    description: "Failed to generate a response. Please try again.",
                    variant: "destructive",
                });
            }
        });
    };

    return (
        <form onSubmit={handleSubmit} className="grid w-full items-start gap-6">
            <div className="grid md:grid-cols-2 gap-6">
                <div className="grid gap-3">
                    <Label htmlFor="customerInquiry">Customer Inquiry</Label>
                    <Textarea
                        id="customerInquiry"
                        placeholder="e.g., 'Do you have this in a different color?'"
                        className="min-h-32"
                        value={customerInquiry}
                        onChange={(e) => setCustomerInquiry(e.target.value)}
                        required
                    />
                </div>
                <div className="grid gap-3">
                    <Label htmlFor="productDetails">Product Details & Context</Label>
                    <Textarea
                        id="productDetails"
                        placeholder="e.g., 'Red Silk Saree, currently out of stock in blue. We can offer a 10% discount on the red one.'"
                        className="min-h-32"
                        value={productDetails}
                        onChange={(e) => setProductDetails(e.target.value)}
                        required
                    />
                </div>
            </div>
            
            <Button type="submit" className="w-full sm:w-auto justify-self-start" disabled={isPending}>
                {isPending ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Generating...
                    </>
                ) : (
                    <>
                        <Bot className="mr-2 h-4 w-4" />
                        Generate Response
                    </>
                )}
            </Button>

            {isPending && !generatedResponse && (
                <div className="grid gap-3">
                    <Label>Generated Response</Label>
                    <Card className="min-h-48 flex items-center justify-center">
                        <CardContent className="p-6 flex flex-col items-center gap-4 text-center">
                            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                            <p className="text-muted-foreground">AI is thinking...</p>
                        </CardContent>
                    </Card>
                </div>
            )}
            
            {generatedResponse && (
                <div className="grid gap-3">
                    <Label htmlFor="generatedResponse">Generated Response</Label>
                    <Textarea
                        id="generatedResponse"
                        readOnly
                        value={generatedResponse}
                        className="min-h-48 bg-card"
                    />
                     <Button variant="secondary" className="w-full sm:w-auto justify-self-start" onClick={() => navigator.clipboard.writeText(generatedResponse)}>
                        Copy to Clipboard
                    </Button>
                </div>
            )}
        </form>
    );
}
