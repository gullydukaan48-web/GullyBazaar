
'use client';

import { useAuth } from '@/context/auth-context';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Edit, Trash2 } from 'lucide-react';
import Link from 'next/link';

export default function SavedAddressesPage() {
  const { user, removeAddress } = useAuth();
  const addresses = user?.addresses || [];

  return (
    <div className="grid gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Saved Addresses</h1>
        <Button asChild>
          <Link href="/account/addresses/add">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add New Address
          </Link>
        </Button>
      </div>
      {addresses.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {addresses.map((addr, index) => (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-base font-medium">
                  Address {index + 1}
                </CardTitle>
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                        <Link href={`/account/addresses/edit/${index}`}>
                            <Edit className="h-4 w-4" />
                        </Link>
                    </Button>
                     <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => removeAddress(index)}>
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
              </CardHeader>
              <CardContent className="grid gap-1 text-sm text-muted-foreground">
                <p className="font-semibold text-foreground">{addr.name}</p>
                <p>{addr.address}</p>
                <p>{addr.city}, {addr.pincode}</p>
                <p>Phone: {addr.phone}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 border-2 border-dashed rounded-lg">
          <p className="text-muted-foreground">You don't have any saved addresses yet.</p>
           <p className="text-sm mt-2 text-muted-foreground">Add an address during your next checkout and save it for future orders.</p>
        </div>
      )}
    </div>
  );
}
