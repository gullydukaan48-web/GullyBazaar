

'use client';

"use client"

import * as React from "react"
import { MoreHorizontal, PlusCircle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import type { Promotion } from "@/lib/types"
import { cn } from "@/lib/utils"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useAuth } from "@/context/auth-context"
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase"
import { collection, query, where, doc, setDoc, deleteDoc } from "firebase/firestore"
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"


function PromotionForm({ promotion, onSave, onCancel }: { promotion?: Promotion | null, onSave: (p: Omit<Promotion, 'dukaanId'>) => void, onCancel: () => void }) {
    const [title, setTitle] = React.useState(promotion?.title || "");
    const [description, setDescription] = React.useState(promotion?.description || "");
    const [discount, setDiscount] = React.useState(promotion?.discount || 0);
    const [type, setType] = React.useState<Promotion['type']>(promotion?.type || 'percentage');
    const [status, setStatus] = React.useState<Promotion['status']>(promotion?.status || 'inactive');

    const handleSubmit = () => {
        const newPromotionData: Omit<Promotion, 'dukaanId'> = {
            id: promotion?.id || `promo_${Date.now()}`,
            title,
            description,
            discount,
            type,
            status,
        };
        onSave(newPromotionData);
    };

    return (
        <>
            <DialogHeader>
                <DialogTitle>{promotion ? "Edit Promotion" : "Add Promotion"}</DialogTitle>
                <DialogDescription>
                    {promotion ? "Update the details of your promotion." : "Add a new promotion to your store."}
                </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="title" className="text-right">Title</Label>
                    <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="description" className="text-right">Description</Label>
                    <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="discount" className="text-right">Discount</Label>
                    <Input id="discount" type="number" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="type" className="text-right">Type</Label>
                    <Select value={type} onValueChange={(v) => setType(v as Promotion['type'])}>
                        <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="percentage">Percentage</SelectItem>
                            <SelectItem value="fixed">Fixed Amount</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                 <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="status" className="text-right">Status</Label>
                    <Select value={status} onValueChange={(v) => setStatus(v as Promotion['status'])}>
                        <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="inactive">Inactive</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={onCancel}>Cancel</Button>
                <Button onClick={handleSubmit}>Save Promotion</Button>
            </DialogFooter>
        </>
    );
}


export default function PromotionList() {
    const { user } = useAuth();
    const { firestore } = useFirebase();
    const { toast } = useToast();

    const promotionsQuery = useMemoFirebase(() => {
        if (!user || !firestore) return null;
        return query(collection(firestore, "promotions"), where("dukaanId", "==", user.id));
    }, [user, firestore]);

    const { data: promotions, isLoading } = useCollection<Promotion>(promotionsQuery);

    const [isDialogOpen, setIsDialogOpen] = React.useState(false);
    const [editingPromotion, setEditingPromotion] = React.useState<Promotion | null>(null);
    const [deleteConfirmationOpen, setDeleteConfirmationOpen] = React.useState(false);
    const [promotionToDelete, setPromotionToDelete] = React.useState<Promotion | null>(null);

    const handleEdit = (promotion: Promotion) => {
        setEditingPromotion(promotion);
        setIsDialogOpen(true);
    };

    const handleAddNew = () => {
        setEditingPromotion(null);
        setIsDialogOpen(true);
    };

    const handleSave = async (promotionData: Omit<Promotion, 'dukaanId'>) => {
        if (!firestore || !user) {
            toast({ title: "Authentication error", variant: "destructive" });
            return;
        }

        const promoWithDukaanId = { ...promotionData, dukaanId: user.id };
        const promoRef = doc(firestore, 'promotions', promoWithDukaanId.id);

        try {
            await setDoc(promoRef, promoWithDukaanId, { merge: true });
            toast({ title: editingPromotion ? "Promotion Updated" : "Promotion Added" });
            handleCancel();
        } catch (error) {
            console.error("Error saving promotion: ", error);
            toast({ title: "Error saving promotion", variant: "destructive" });
        }
    };

    const handleCancel = () => {
        setIsDialogOpen(false);
        setEditingPromotion(null);
    };

    const handleDeleteRequest = (promotion: Promotion) => {
        setPromotionToDelete(promotion);
        setDeleteConfirmationOpen(true);
    };

    const handleDelete = async () => {
        if (promotionToDelete && firestore) {
            const promoRef = doc(firestore, 'promotions', promotionToDelete.id);
            try {
                await deleteDoc(promoRef);
                toast({ title: "Promotion Deleted" });
            } catch (error) {
                console.error("Error deleting promotion: ", error);
                toast({ title: "Error deleting promotion", variant: "destructive" });
            }
        }
        setDeleteConfirmationOpen(false);
        setPromotionToDelete(null);
    };

    const handleStatusChange = async (promoId: string, status: Promotion['status']) => {
        if (firestore) {
            const promoRef = doc(firestore, 'promotions', promoId);
            try {
                await setDoc(promoRef, { status }, { merge: true });
                toast({ title: `Promotion ${status === 'active' ? 'activated' : 'deactivated'}.` });
            } catch (error) {
                console.error("Error updating promotion status: ", error);
                toast({ title: "Error updating status", variant: "destructive" });
            }
        }
    };
    
    return (
        <Dialog open={isDialogOpen} onOpenChange={(isOpen) => {
          if (!isOpen) {
            handleCancel();
          }
          setIsDialogOpen(isOpen)
        }}>
            <div className="flex items-center justify-end mb-4">
                <DialogTrigger asChild>
                    <Button onClick={handleAddNew} size="sm" className="gap-1">
                        <PlusCircle className="h-3.5 w-3.5" />
                        <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                            Add Promotion
                        </span>
                    </Button>
                </DialogTrigger>
            </div>
             {isLoading ? (
                <div className="flex justify-center items-center h-48"><Loader2 className="h-8 w-8 animate-spin" /></div>
            ) : (
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Title</TableHead>
                            <TableHead className="hidden md:table-cell">Discount</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>
                                <span className="sr-only">Actions</span>
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {promotions && promotions.map((promo) => (
                            <TableRow key={promo.id}>
                                <TableCell>
                                    <div className="font-medium">{promo.title}</div>
                                    <div className="hidden text-sm text-muted-foreground md:inline">
                                        {promo.description}
                                    </div>
                                </TableCell>
                                <TableCell className="hidden md:table-cell">
                                    {promo.type === 'percentage' ? `${promo.discount}%` : `₹${promo.discount.toFixed(2)}`}
                                </TableCell>
                                <TableCell>
                                    <Badge variant={promo.status === 'active' ? 'default' : 'outline'} className={cn('capitalize', promo.status === 'active' ? 'bg-green-500/80 hover:bg-green-600/80' : '')}>
                                        {promo.status}
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon">
                                                <MoreHorizontal className="h-4 w-4" />
                                                <span className="sr-only">Promotion Actions</span>
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onSelect={() => handleEdit(promo)}>Edit</DropdownMenuItem>
                                            {promo.status === 'active' ? (
                                                <DropdownMenuItem onSelect={() => handleStatusChange(promo.id, 'inactive')}>Deactivate</DropdownMenuItem>
                                            ) : (
                                                <DropdownMenuItem onSelect={() => handleStatusChange(promo.id, 'active')}>Activate</DropdownMenuItem>
                                            )}
                                            <DropdownMenuItem onSelect={() => handleDeleteRequest(promo)} className="text-destructive">Delete</DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                        {promotions && promotions.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={4} className="h-24 text-center">
                                    No promotions found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            )}
            <DialogContent className="sm:max-w-[480px]">
                <PromotionForm promotion={editingPromotion} onSave={handleSave} onCancel={handleCancel} />
            </DialogContent>
            <AlertDialog open={deleteConfirmationOpen} onOpenChange={setDeleteConfirmationOpen}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete the promotion "{promotionToDelete?.title}".
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
        </Dialog>
    )
}
