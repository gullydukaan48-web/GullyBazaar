

'use client';

import React, { useRef } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import type { Order } from '@/lib/types';
import type { Settings } from '@/context/settings-context';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Download } from 'lucide-react';
import { GullyBazaarLogo } from './ui/gullybazaar-logo';

interface InvoiceProps {
  order: Order;
  settings: Settings;
}

const Invoice: React.FC<InvoiceProps> = ({ order, settings }) => {
  const invoiceRef = useRef<HTMLDivElement>(null);

  const handleDownload = () => {
    const input = invoiceRef.current;
    if (input) {
      html2canvas(input, { scale: 2 }).then((canvas) => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;
        const ratio = canvasWidth / canvasHeight;
        const width = pdfWidth;
        const height = width / ratio;

        let finalHeight = height;
        if (height > pdfHeight) {
            finalHeight = pdfHeight;
        }

        pdf.addImage(imgData, 'PNG', 0, 0, width, finalHeight);
        pdf.save(`invoice-${order.id}.pdf`);
      });
    }
  };

  return (
    <div className="bg-background text-foreground">
        <div ref={invoiceRef} className="p-8">
            <header className="flex justify-between items-center pb-6 border-b">
                <div>
                    <GullyBazaarLogo className="h-24" />
                    <p className="text-muted-foreground text-sm mt-2">{settings.storeAddress}</p>
                </div>
                <div className="text-right">
                    <h1 className="text-3xl font-bold uppercase tracking-wider">Invoice</h1>
                    <p className="text-muted-foreground"># {order.id.slice(-6).toUpperCase()}</p>
                </div>
            </header>

            <section className="grid md:grid-cols-2 gap-8 my-6">
                <div>
                    <h2 className="font-semibold mb-2">Billed To:</h2>
                    <div className="text-muted-foreground text-sm">
                        <p className="font-bold text-foreground">{order.shippingAddress.name}</p>
                        <p>{order.shippingAddress.address}</p>
                        <p>{order.shippingAddress.city}, {order.shippingAddress.pincode}</p>
                        <p>{order.shippingAddress.phone}</p>
                    </div>
                </div>
                <div className="text-right">
                    <div className="grid grid-cols-2">
                        <span className="font-semibold">Invoice Date:</span>
                        <span>{new Date(order.date).toLocaleDateString('en-GB')}</span>
                    </div>
                     <div className="grid grid-cols-2 mt-1">
                        <span className="font-semibold">Order Status:</span>
                        <span className="capitalize">{order.status.replace(/_/g, ' ')}</span>
                    </div>
                </div>
            </section>

            <section>
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[80px]">#</TableHead>
                            <TableHead>Item</TableHead>
                            <TableHead className="text-right">Qty</TableHead>
                            <TableHead className="text-right">Rate</TableHead>
                            <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {order.items.map((item, index) => (
                            <TableRow key={item.id}>
                                <TableCell>{index + 1}</TableCell>
                                <TableCell>{item.title}</TableCell>
                                <TableCell className="text-right">{item.quantity}</TableCell>
                                <TableCell className="text-right">₹{item.price.toFixed(2)}</TableCell>
                                <TableCell className="text-right">₹{(item.price * item.quantity).toFixed(2)}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </section>
            
            <Separator className='my-6'/>

            <section className="flex justify-end">
                <div className="w-full max-w-xs grid gap-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span>₹{order.items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">Delivery Fee</span>
                        <span>₹50.00</span>
                    </div>
                    <Separator className='my-2' />
                    <div className="flex justify-between font-bold text-lg">
                        <span>Grand Total</span>
                        <span>₹{order.total.toFixed(2)}</span>
                    </div>
                </div>
            </section>
            
            <footer className="mt-8 pt-6 border-t text-center text-muted-foreground text-xs">
                <p>Thank you for your business!</p>
                <p>If you have any questions, please contact us at {settings.ownerEmail}.</p>
            </footer>
        </div>
        <div className="p-4 bg-muted/50 flex justify-end">
             <Button onClick={handleDownload}>
                <Download className="mr-2 h-4 w-4" />
                Download Invoice
            </Button>
        </div>
    </div>
  );
};

export default Invoice;
