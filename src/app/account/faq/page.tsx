'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const faqs = [
    {
        question: "How do I place an order?",
        answer: "To place an order, simply browse our products, select the items you wish to purchase, add them to your cart, and proceed to checkout. Follow the on-screen instructions to enter your shipping details and payment information to complete your order."
    },
    {
        question: "What payment methods do you accept?",
        answer: "We accept Cash on Delivery (COD), all major credit and debit cards (Visa, MasterCard, American Express), and various UPI payment options."
    },
    {
        question: "How can I track my order?",
        answer: "Once your order is shipped, you will receive an email with a tracking link. You can also find the tracking information in the 'My Orders' section of your account."
    },
    {
        question: "What is your return policy?",
        answer: "We offer a 30-minute return policy for most items from the time of delivery. The item must be unused and in its original packaging. To initiate a return, please go to the 'My Orders' page and select the 'Return/Exchange' option for the relevant order within the time limit."
    },
    {
        question: "How long does delivery take?",
        answer: "For locations within 10kms, orders are typically delivered within 60 to 120 minutes. For locations beyond 10kms, we offer same-day delivery. You will see a more accurate estimated delivery time at checkout."
    },
    {
        question: "Can I cancel my order?",
        answer: "You can cancel your order from the 'My Orders' page as long as it has not been shipped. If the order has already been shipped, you will need to initiate a return once you receive it."
    },
    {
        question: "Do you ship internationally?",
        answer: "Currently, we only ship within India. We are working on expanding our services to other countries in the future."
    }
];

export default function FaqPage() {
  return (
    <Card>
        <CardHeader>
            <CardTitle className="text-2xl">Frequently Asked Questions</CardTitle>
        </CardHeader>
        <CardContent>
             <Accordion type="single" collapsible className="w-full">
                {faqs.map((faq, index) => (
                    <AccordionItem key={index} value={`item-${index}`}>
                        <AccordionTrigger>{faq.question}</AccordionTrigger>
                        <AccordionContent>
                            {faq.answer}
                        </AccordionContent>
                    </AccordionItem>
                ))}
            </Accordion>
        </CardContent>
    </Card>
  );
}
