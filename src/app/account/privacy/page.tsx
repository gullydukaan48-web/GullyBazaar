
'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const privacySections = [
    {
        title: "Information We Collect",
        content: [
            "Personal Information: When you create an account, we collect your name, email address, and phone number.",
            "Address Information: We collect your shipping and billing addresses to process and deliver your orders.",
            "Order Information: We store details of your past orders, including products purchased, prices, and dates.",
            "Usage Data: We may collect information about how you interact with our website, such as pages visited and time spent.",
        ],
    },
    {
        title: "How We Use Your Information",
        content: [
            "To Process Transactions: We use your information to process payments, fulfill orders, and manage deliveries.",
            "To Improve Our Services: We analyze usage data to understand customer preferences and improve our app's functionality and product offerings.",
            "To Communicate With You: We may use your contact information to send you order updates, promotional offers, and newsletters. You can opt-out of marketing communications at any time.",
            "For Security: To protect against fraud and unauthorized transactions.",
        ],
    },
    {
        title: "Information Sharing and Disclosure",
        content: [
            "We do not sell, trade, or otherwise transfer your personally identifiable information to outside parties, except to trusted third parties who assist us in operating our website, conducting our business, or servicing you, so long as those parties agree to keep this information confidential.",
            "We may also release your information when we believe release is appropriate to comply with the law, enforce our site policies, or protect ours or others' rights, property, or safety.",
        ],
    },
    {
        title: "Data Security",
        content: [
            "We implement a variety of security measures to maintain the safety of your personal information. Your personal information is contained behind secured networks and is only accessible by a limited number of persons who have special access rights to such systems, and are required to keep the information confidential.",
            "All payment transactions are processed through a gateway provider and are not stored or processed on our servers.",
        ],
    },
     {
        title: "Your Rights and Choices",
        content: [
            "You have the right to access, correct, or delete your personal information at any time. You can manage your saved addresses and view your order history directly from your account page.",
            "You can choose to opt-out of receiving marketing emails from us by following the unsubscribe link in the email.",
        ],
    },
    {
        title: "Changes to This Policy",
        content: [
            "We may update this privacy policy from time to time. We will notify you of any changes by posting the new privacy policy on this page. You are advised to review this Privacy Policy periodically for any changes.",
        ],
    },
];

export default function PrivacyPage() {
  const [lastUpdated, setLastUpdated] = useState('');

  useEffect(() => {
    // This ensures the date is only rendered on the client, avoiding a hydration mismatch.
    setLastUpdated(new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }));
  }, []);

  return (
    <Card>
        <CardHeader>
            <CardTitle className="text-2xl">Account Privacy</CardTitle>
            <CardDescription>
                {lastUpdated ? `Last updated: ${lastUpdated}` : 'Loading...'}
            </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
            <p className="text-muted-foreground">
                At GullyBazaar, we are committed to protecting your privacy. This Privacy Policy outlines how we collect, use, disclose, and safeguard your information when you visit our website.
            </p>
            <Separator />
            {privacySections.map((section, index) => (
                <div key={index} className="grid gap-3">
                    <h3 className="text-lg font-semibold">{section.title}</h3>
                    <ul className="grid gap-2 list-disc list-inside text-muted-foreground">
                        {section.content.map((point, i) => (
                            <li key={i}>{point}</li>
                        ))}
                    </ul>
                </div>
            ))}
             <Separator />
             <div className="grid gap-3">
                <h3 className="text-lg font-semibold">Contact Us</h3>
                <p className="text-muted-foreground">
                    If you have any questions or concerns about our Privacy Policy, please contact us at <a href="mailto:support@gullybazaar.com" className="text-primary hover:underline">support@gullybazaar.com</a>.
                </p>
            </div>
        </CardContent>
    </Card>
  );
}
