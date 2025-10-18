

'use client';


"use client"

import * as React from "react"
import Image from "next/image"
import { MoreHorizontal, PlusCircle, Upload, Video, X, Trash2 } from "lucide-react"
import Autoplay from "embla-carousel-autoplay"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { Product, ProductDetails, Promotion, Variant } from "@/lib/types"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../ui/accordion"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select"
import { ScrollArea } from "../ui/scroll-area"
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel"
import { cn } from "@/lib/utils"
import { useAuth } from "@/context/auth-context"
import { useFirebase, useCollection, useMemoFirebase } from "@/firebase"
import { collection, query, doc, setDoc, deleteDoc } from "firebase/firestore"
import { ref, uploadBytes, getDownloadURL, FirebaseStorage } from "firebase/storage";
import { useToast } from "@/hooks/use-toast"
import { Loader2 } from "lucide-react"
import { categories } from "@/lib/data-categories"

const uploadFile = async (file: File, productId: string, storage: FirebaseStorage, userId: string): Promise<string> => {
    if (!storage || !userId) throw new Error("Storage service or user ID not available.");
    const filePath = `products/${userId}/${productId}/${file.name}_${Date.now()}`;
    const fileRef = ref(storage, filePath);
    await uploadBytes(fileRef, file);
    return await getDownloadURL(fileRef);
};


function ProductForm({ product, onSave, onCancel }: { product?: Product | null, onSave: (p: Product) => Promise<void>, onCancel: () => void }) {
  const [title, setTitle] = React.useState(product?.title || "")
  const [description, setDescription] = React.useState(product?.description || "")
  const [category, setCategory] = React.useState(product?.category || "")
  const [variants, setVariants] = React.useState<Variant[]>(product?.variants || [{ id: `var_${Date.now()}`, size: '', color: '', stock: 0, price: 0, mrp: 0 }])
  const [details, setDetails] = React.useState<ProductDetails>(product?.details || {})
  const [images, setImages] = React.useState<(string | File)[]>(product?.images || [])
  const [videos, setVideos] = React.useState<(string | File)[]>(product?.videos || [])
  const [isUploading, setIsUploading] = React.useState(false);
  const { storage } = useFirebase();
  const { user } = useAuth();
  const { toast } = useToast();

  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>, mediaType: 'image' | 'video') => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      if (mediaType === 'image') {
        const remainingSlots = 5 - images.length;
        setImages(prev => [...prev, ...files.slice(0, remainingSlots)]);
      } else {
        const remainingSlots = 5 - videos.length;
        setVideos(prev => [...prev, ...files.slice(0, remainingSlots)]);
      }
    }
  }

  const removeMedia = (index: number, mediaType: 'image' | 'video') => {
    if (mediaType === 'image') {
      setImages(prev => prev.filter((_, i) => i !== index));
    } else {
      setVideos(prev => prev.filter((_, i) => i !== index));
    }
  };

  const handleDetailChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setDetails(prev => ({ ...prev, [name]: value }));
  }
  
  const handleSelectChange = (name: keyof ProductDetails, value: string) => {
    setDetails(prev => ({ ...prev, [name]: value }));
  }
  
  const handleVariantChange = (index: number, field: keyof Variant, value: string | number) => {
    const newVariants = [...variants];
    const variant = newVariants[index];
    if (typeof variant[field] === 'number') {
        (variant[field] as number) = Number(value);
    } else {
        (variant[field] as string) = String(value);
    }
    setVariants(newVariants);
  };
  
  const addVariant = () => {
    setVariants([...variants, { id: `var_${Date.now()}`, size: '', color: '', stock: 0, price: 0, mrp: 0 }]);
  };

  const removeVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!category) {
        toast({ title: "Please select a category.", variant: "destructive" });
        return;
    }
    if (!user || !user.pincode) {
        toast({ title: "User pincode not found.", description: "Please ensure your profile has a pincode set.", variant: "destructive" });
        return;
    }
     if (!storage) {
      toast({ title: "Storage service not available. Please try again later.", variant: "destructive" });
      return;
    }
    setIsUploading(true);
    toast({ title: "Saving product...", description: "Please wait while we upload media files." });

    const productId = product?.id || `prod_${Date.now()}`;
    
    try {
        const imageUrls = await Promise.all(
            images.map(img => (typeof img === 'string' ? Promise.resolve(img) : uploadFile(img, productId, storage, user.id)))
        );

        const videoUrls = await Promise.all(
            videos.map(vid => (typeof vid === 'string' ? Promise.resolve(vid) : uploadFile(vid, productId, storage, user.id)))
        );

        const newProductData: Product = {
          id: productId,
          dukaanId: user.id,
          pincode: user.pincode,
          title,
          description,
          category,
          images: imageUrls,
          videos: videoUrls,
          details,
          variants,
        }
        await onSave(newProductData);
    } catch(error) {
        console.error("Failed to upload files or save product:", error);
        toast({
            title: "Save Failed",
            description: "There was an error uploading media or saving the product. Please check your network and storage rules.",
            variant: "destructive"
        });
    } finally {
        setIsUploading(false);
    }
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{product ? "Edit Product" : "Add Product"}</DialogTitle>
        <DialogDescription>
          {product ? "Update the details of your product." : "Add a new product to your catalog."}
        </DialogDescription>
      </DialogHeader>
      <ScrollArea className="max-h-[70vh] pr-4">
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="title" className="text-right">
              Title
            </Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-start gap-4">
            <Label htmlFor="description" className="text-right pt-2">
              Description
            </Label>
            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} className="col-span-3" />
          </div>
           <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="category" className="text-right">Category</Label>
            <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                    {categories.map(cat => (
                        <SelectItem key={cat.slug} value={cat.name}>{cat.name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
           </div>

          <Accordion type="multiple" className="w-full" defaultValue={['variants', 'media']}>
             <AccordionItem value="variants">
                <AccordionTrigger>Product Variants</AccordionTrigger>
                <AccordionContent>
                    <div className="grid gap-6 py-4">
                        {variants.map((variant, index) => (
                            <div key={variant.id} className="grid gap-4 border p-4 rounded-md relative">
                                <Label className="text-sm font-semibold">Variant {index + 1}</Label>
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor={`variant-size-${index}`}>Size</Label>
                                        <Input id={`variant-size-${index}`} value={variant.size} onChange={e => handleVariantChange(index, 'size', e.target.value)} />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor={`variant-color-${index}`}>Color</Label>
                                        <Input id={`variant-color-${index}`} value={variant.color} onChange={e => handleVariantChange(index, 'color', e.target.value)} />
                                    </div>
                                </div>
                                <div className="grid md:grid-cols-3 gap-4">
                                     <div className="grid gap-2">
                                        <Label htmlFor={`variant-mrp-${index}`}>MRP</Label>
                                        <Input id={`variant-mrp-${index}`} type="number" value={variant.mrp} onChange={e => handleVariantChange(index, 'mrp', e.target.value)} />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor={`variant-price-${index}`}>Offer Price</Label>
                                        <Input id={`variant-price-${index}`} type="number" value={variant.price} onChange={e => handleVariantChange(index, 'price', e.target.value)} />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor={`variant-stock-${index}`}>Stock</Label>
                                        <Input id={`variant-stock-${index}`} type="number" value={variant.stock} onChange={e => handleVariantChange(index, 'stock', e.target.value)} />
                                    </div>
                                </div>
                                {variants.length > 1 && (
                                <Button variant="ghost" size="icon" className="absolute top-2 right-2 text-destructive" onClick={() => removeVariant(index)}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                                )}
                            </div>
                        ))}
                        <Button variant="outline" size="sm" onClick={addVariant} className="mt-4">
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add Another Variant
                        </Button>
                    </div>
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="media">
                <AccordionTrigger>Product Media</AccordionTrigger>
                <AccordionContent>
                   <div className="grid gap-6 py-4">
                        <div className="grid gap-3">
                            <Label htmlFor="images">Images (up to 5)</Label>
                             <div className="flex items-center gap-2">
                                <Input id="images" type="file" accept="image/*" multiple onChange={(e) => handleMediaChange(e, 'image')} className="hidden" disabled={images.length >= 5} />
                                <Label htmlFor="images" className={cn("cursor-pointer flex items-center gap-2 border rounded-md px-3 py-2 text-sm hover:bg-muted", images.length >= 5 && "cursor-not-allowed opacity-50")}>
                                    <Upload className="h-4 w-4" />
                                    <span>{images.length > 0 ? `Add More` : `Add Images`}</span>
                                </Label>
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                                {images.map((img, index) => (
                                    <div key={index} className="relative group">
                                        <Image src={typeof img === 'string' ? img : URL.createObjectURL(img)} alt={`Product image ${index + 1}`} width={100} height={100} className="rounded-md object-cover w-full aspect-square" />
                                        <Button variant="destructive" size="icon" className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => removeMedia(index, 'image')}>
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="grid gap-3">
                            <Label htmlFor="videos">Videos (up to 5)</Label>
                            <div className="flex items-center gap-2">
                                <Input id="videos" type="file" accept="video/*" multiple onChange={(e) => handleMediaChange(e, 'video')} className="hidden" disabled={videos.length >= 5} />
                                <Label htmlFor="videos" className={cn("cursor-pointer flex items-center gap-2 border rounded-md px-3 py-2 text-sm hover:bg-muted", videos.length >= 5 && "cursor-not-allowed opacity-50")}>
                                    <Video className="h-4 w-4" />
                                    <span>{videos.length > 0 ? `Add More` : `Add Videos`}</span>
                                </Label>
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                                {videos.map((vid, index) => (
                                    <div key={index} className="relative group">
                                        <video src={typeof vid === 'string' ? vid : URL.createObjectURL(vid)} className="rounded-md object-cover w-full aspect-square bg-muted" />
                                        <Button variant="destructive" size="icon" className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100" onClick={() => removeMedia(index, 'video')}>
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </div>
                   </div>
                </AccordionContent>
            </AccordionItem>
            <AccordionItem value="attributes">
              <AccordionTrigger>Product Attributes</AccordionTrigger>
              <AccordionContent>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="gender" className="text-right">Gender</Label>
                    <Select name="gender" value={details.gender} onValueChange={(v) => handleSelectChange('gender', v)}>
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Men">Men</SelectItem>
                        <SelectItem value="Women">Women</SelectItem>
                        <SelectItem value="Unisex">Unisex</SelectItem>
                        <SelectItem value="Kids">Kids</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="type" className="text-right">Type</Label>
                    <Input id="type" name="type" value={details.type || ''} onChange={handleDetailChange} className="col-span-3" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="color" className="text-right">General Colour</Label>
                    <Input id="color" name="color" value={details.color || ''} onChange={handleDetailChange} className="col-span-3" />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="colorFamily" className="text-right">Colour Family</Label>
                    <Input id="colorFamily" name="colorFamily" value={details.colorFamily || ''} onChange={handleDetailChange} className="col-span-3" />
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="fabric">
              <AccordionTrigger>Fabric &amp; Wash Care</AccordionTrigger>
              <AccordionContent>
                 <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="fabric" className="text-right">Fabric</Label>
                      <Input id="fabric" name="fabric" value={details.fabric || ''} onChange={handleDetailChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="fabricComposition" className="text-right">Fabric Composition</Label>
                      <Input id="fabricComposition" name="fabricComposition" value={details.fabricComposition || ''} onChange={handleDetailChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="design" className="text-right">Design</Label>
                      <Input id="design" name="design" value={details.design || ''} onChange={handleDetailChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="washCare" className="text-right">Wash Care</Label>
                      <Input id="washCare" name="washCare" value={details.washCare || ''} onChange={handleDetailChange} className="col-span-3" />
                    </div>
                 </div>
              </AccordionContent>
            </AccordionItem>
             <AccordionItem value="legal">
              <AccordionTrigger>Legal &amp; Logistics</AccordionTrigger>
              <AccordionContent>
                 <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="returnPolicy" className="text-right">Return Policy</Label>
                      <Input id="returnPolicy" name="returnPolicy" value={details.returnPolicy || ''} onChange={handleDetailChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="unit" className="text-right">Unit</Label>
                      <Input id="unit" name="unit" value={details.unit || ''} onChange={handleDetailChange} className="col-span-3" />
                    </div>
                     <div className="grid grid-cols-4 items-start gap-4">
                      <Label htmlFor="manufacturer" className="text-right">Manufacturer</Label>
                      <Textarea id="manufacturer" name="manufacturer" value={details.manufacturer || ''} onChange={handleDetailChange} className="col-span-3" />
                    </div>
                     <div className="grid grid-cols-4 items-start gap-4">
                      <Label htmlFor="marketer" className="text-right">Marketer</Label>
                      <Textarea id="marketer" name="marketer" value={details.marketer || ''} onChange={handleDetailChange} className="col-span-3" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="countryOfOrigin" className="text-right">Country of Origin</Label>
                      <Input id="countryOfOrigin" name="countryOfOrigin" value={details.countryOfOrigin || ''} onChange={handleDetailChange} className="col-span-3" />
                    </div>
                 </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </ScrollArea>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel} disabled={isUploading}>Cancel</Button>
        <Button onClick={handleSubmit} disabled={isUploading}>
            {isUploading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Product
        </Button>
      </DialogFooter>
    </>
  )
}

function ProductCard({ product, promotions, onEdit, onDelete, onMarkOutOfStock }: { product: Product, promotions: Promotion[], onEdit: (product: Product) => void, onDelete: (product: Product) => void, onMarkOutOfStock: (product: Product) => void }) {
  const [api, setApi] = React.useState<CarouselApi>()
  const [current, setCurrent] = React.useState(0)
  
  const hasImages = product.images && product.images.length > 0;
  
  const plugin = React.useRef(
    Autoplay({ delay: 2000, stopOnInteraction: false, stopOnMouseEnter: true })
  )

  React.useEffect(() => {
    if (!api) {
      return
    }
    
    setCurrent(api.selectedScrollSnap() + 1)

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap() + 1)
    })
  }, [api])

  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);

  const baseVariant = product.variants[0] || { price: 0, mrp: 0, stock: 0 };
  const activePromotions = promotions.filter(p => p.status === 'active');
  let finalPrice = baseVariant.price;
  let appliedPromotion = null;

  if (activePromotions.length > 0) {
      const firstActivePromo = activePromotions[0];
      if (firstActivePromo.type === 'percentage') {
          finalPrice = baseVariant.price * (1 - firstActivePromo.discount / 100);
          appliedPromotion = `${firstActivePromo.discount}% off`;
      } else if (firstActivePromo.type === 'fixed') {
          finalPrice = baseVariant.price - firstActivePromo.discount;
          appliedPromotion = `₹${firstActivePromo.discount} off`;
      }
  }

  const discount = baseVariant.mrp > finalPrice ? Math.round(((baseVariant.mrp - finalPrice) / baseVariant.mrp) * 100) : 0;
  
  const imageCount = hasImages ? product.images.length : 0;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="p-0 border-b relative">
        {hasImages ? (
          <Carousel
            setApi={setApi}
            plugins={[plugin.current]}
            opts={{
              loop: imageCount > 1,
            }}
            onMouseEnter={() => plugin.current.stop()}
            onMouseLeave={() => plugin.current.play()}
          >
            <CarouselContent>
              {product.images.map((imageUrl, index) => {
                  return (
                    <CarouselItem key={index}>
                        <Image
                          alt={product.title}
                          className="aspect-square w-full object-cover"
                          height="300"
                          src={imageUrl}
                          width="300"
                        />
                    </CarouselItem>
                  )
                })}
            </CarouselContent>
          </Carousel>
        ) : (
          <div className="aspect-square w-full bg-muted flex items-center justify-center">
            <span className="text-muted-foreground">No Image</span>
          </div>
        )}
        {hasImages && imageCount > 1 && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-2">
            {Array.from({ length: imageCount }).map((_, i) => (
              <Button
                key={i}
                size="icon"
                variant="ghost"
                className={cn(
                  "h-1.5 w-1.5 rounded-full p-0 bg-white/50",
                  "hover:bg-white",
                  i + 1 === current && "bg-white"
                )}
                onClick={() => api?.scrollTo(i)}
              />
            ))}
          </div>
        )}
         {appliedPromotion && (
          <Badge variant="destructive" className="absolute top-2 left-2">{appliedPromotion}</Badge>
        )}
      </CardHeader>
      <CardContent className="p-4 grid gap-2">
        <CardTitle className="text-base line-clamp-1">{product.title}</CardTitle>
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-bold">₹{finalPrice.toFixed(2)}</span>
           {discount > 0 && (
            <>
                <span className="text-sm text-muted-foreground line-through">₹{baseVariant.mrp.toFixed(2)}</span>
                <span className="text-sm font-semibold text-green-600">{discount}% off</span>
            </>
          )}
        </div>
         {product.variants.length > 1 && (
            <div className="text-xs text-muted-foreground">
                {product.variants.length} variants available
            </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between items-center p-4 pt-0">
        <Badge variant={totalStock > 0 ? "outline" : "destructive"}>
          {totalStock > 0 ? `${totalStock} in stock` : "Out of stock"}
        </Badge>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button aria-haspopup="true" size="icon" variant="ghost">
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Toggle menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => onEdit(product)}>Edit</DropdownMenuItem>
             {totalStock > 0 && (
              <DropdownMenuItem onSelect={() => onMarkOutOfStock(product)}>
                Mark as Out of Stock
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onSelect={() => onDelete(product)} className="text-destructive">Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardFooter>
    </Card>
  )
}

export default function ProductList() {
  const { user } = useAuth();
  const { firestore } = useFirebase();
  const { toast } = useToast();
  
  const productsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, "users", user.id, "products"));
  }, [user, firestore]);
  
  const { data: products, isLoading } = useCollection<Product>(productsQuery);

  const [promotions, setPromotions] = React.useState<Promotion[]>([]);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false)
  const [editingProduct, setEditingProduct] = React.useState<Product | null>(null)
  const [deleteConfirmationOpen, setDeleteConfirmationOpen] = React.useState(false)
  const [productToDelete, setProductToDelete] = React.useState<Product | null>(null)

  const handleEdit = (product: Product) => {
    setEditingProduct(product)
    setIsDialogOpen(true)
  }
  
  const handleAddNew = () => {
    setEditingProduct(null)
    setIsDialogOpen(true)
  }

  const handleSaveProduct = async (productData: Product) => {
    if (!firestore || !user) {
        toast({ title: "Authentication error", variant: "destructive" });
        return;
    }
    
    const isEditing = !!editingProduct;
    try {
        const userProductRef = doc(firestore, 'users', user.id, 'products', productData.id);
        const publicProductRef = doc(firestore, 'products', productData.id);

        await Promise.all([
            setDoc(userProductRef, productData, { merge: true }),
            setDoc(publicProductRef, productData, { merge: true })
        ]);
        
        toast({ title: isEditing ? "Product Updated" : "Product Added" });
        handleCancel();
    } catch (error) {
        console.error("Error saving product: ", error);
        toast({
            title: "Error saving product",
            description: "Please check your Firestore security rules and network connection.",
            variant: "destructive"
        });
    }
  }

  const handleDeleteRequest = (product: Product) => {
    setProductToDelete(product);
    setDeleteConfirmationOpen(true);
  };

  const handleDeleteProduct = async () => {
    if (productToDelete && firestore && user) {
      const userProductRef = doc(firestore, 'users', user.id, 'products', productToDelete.id);
      const publicProductRef = doc(firestore, 'products', productToDelete.id);
      try {
        await deleteDoc(userProductRef);
        await deleteDoc(publicProductRef);
        toast({ title: "Product Deleted" });
      } catch (error) {
        console.error("Error deleting product: ", error);
        toast({ title: "Error deleting product", variant: "destructive" });
      }
    }
    setDeleteConfirmationOpen(false);
    setProductToDelete(null);
  };
  
  const handleCancel = () => {
    setIsDialogOpen(false)
    setEditingProduct(null)
  }

  const handleMarkOutOfStock = async (productToToggle: Product) => {
    if (!firestore || !user) return;
    const updatedVariants = productToToggle.variants.map(v => ({ ...v, stock: 0 }));
    const userProductRef = doc(firestore, 'users', user.id, 'products', productToToggle.id);
    const publicProductRef = doc(firestore, 'products', productToToggle.id);
    try {
        await setDoc(userProductRef, { variants: updatedVariants }, { merge: true });
        await setDoc(publicProductRef, { variants: updatedVariants }, { merge: true });
        toast({ title: "Product marked as out of stock." });
    } catch (error) {
        console.error("Error marking out of stock: ", error);
        toast({ title: "Error updating stock", variant: "destructive" });
    }
  };

  return (
    <>
      <Dialog open={isDialogOpen} onOpenChange={(isOpen) => {
        if (!isOpen) {
          handleCancel();
        }
        setIsDialogOpen(isOpen);
      }}>
        <div className="flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Products</h2>
              <p className="text-muted-foreground">Manage your product catalog and inventory.</p>
            </div>
            <DialogTrigger asChild>
              <Button onClick={handleAddNew} size="sm" className="gap-1">
                <PlusCircle className="h-3.5 w-3.5" />
                <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                  Add Product
                </span>
              </Button>
            </DialogTrigger>
          </div>
          {isLoading && (
            <div className="flex justify-center items-center h-64">
              <Loader2 className="h-12 w-12 animate-spin" />
            </div>
          )}
          {!isLoading && products && products.length > 0 && (
            <div className="grid gap-4 md:gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} promotions={promotions} onEdit={handleEdit} onDelete={handleDeleteRequest} onMarkOutOfStock={handleMarkOutOfStock} />
              ))}
            </div>
          )}
          {!isLoading && (!products || products.length === 0) && (
            <div className="text-center py-12 border-2 border-dashed rounded-lg">
                <h3 className="text-lg font-semibold">No Products Found</h3>
                <p className="text-muted-foreground mt-2">Get started by adding your first product.</p>
            </div>
          )}
        </div>
        <DialogContent className="sm:max-w-4xl">
          <ProductForm product={editingProduct} onSave={handleSaveProduct} onCancel={handleCancel} />
        </DialogContent>
      </Dialog>
      <AlertDialog open={deleteConfirmationOpen} onOpenChange={setDeleteConfirmationOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the product "{productToDelete?.title}" from your catalog.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteProduct} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
