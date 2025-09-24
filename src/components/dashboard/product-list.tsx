"use client"

import * as React from "react"
import Image from "next/image"
import { MoreHorizontal, PlusCircle } from "lucide-react"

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
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { products as initialProducts } from "@/lib/data"
import type { Product } from "@/lib/types"
import { PlaceHolderImages } from "@/lib/placeholder-images"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

function ProductForm({ product, onSave, onCancel }: { product?: Product | null, onSave: (p: Product) => void, onCancel: () => void }) {
  const [title, setTitle] = React.useState(product?.title || "")
  const [description, setDescription] = React.useState(product?.description || "")
  const [price, setPrice] = React.useState(product?.price || 0)
  const [stock, setStock] = React.useState(product?.stock || 0)

  const handleSubmit = () => {
    const newProductData: Product = {
      id: product?.id || `prod_${Date.now()}`,
      title,
      description,
      price,
      mrp: price * 1.5, // Mock MRP
      category: product?.category || "Uncategorized",
      stock,
      images: product?.images || [`${Math.floor(Math.random() * 5) + 1}`],
    }
    onSave(newProductData);
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{product ? "Edit Product" : "Add Product"}</DialogTitle>
        <DialogDescription>
          {product ? "Update the details of your product." : "Add a new product to your catalog."}
        </DialogDescription>
      </DialogHeader>
      <div className="grid gap-4 py-4">
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="title" className="text-right">
            Title
          </Label>
          <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} className="col-span-3" />
        </div>
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="description" className="text-right">
            Description
          </Label>
          <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} className="col-span-3" />
        </div>
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="price" className="text-right">
            Price
          </Label>
          <Input id="price" type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} className="col-span-3" />
        </div>
        <div className="grid grid-cols-4 items-center gap-4">
          <Label htmlFor="stock" className="text-right">
            Stock
          </Label>
          <Input id="stock" type="number" value={stock} onChange={(e) => setStock(Number(e.target.value))} className="col-span-3" />
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button onClick={handleSubmit}>Save Product</Button>
      </DialogFooter>
    </>
  )
}

export default function ProductList() {
  const [products, setProducts] = React.useState<Product[]>(initialProducts)
  const [isDialogOpen, setIsDialogOpen] = React.useState(false)
  const [editingProduct, setEditingProduct] = React.useState<Product | null>(null)

  const handleEdit = (product: Product) => {
    setEditingProduct(product)
    setIsDialogOpen(true)
  }
  
  const handleAddNew = () => {
    setEditingProduct(null)
    setIsDialogOpen(true)
  }

  const handleSaveProduct = (product: Product) => {
    if (editingProduct) {
      setProducts(products.map(p => p.id === product.id ? product : p))
    } else {
      setProducts([product, ...products])
    }
    handleCancel()
  }
  
  const handleCancel = () => {
    setIsDialogOpen(false)
    setEditingProduct(null)
  }

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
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
        <div className="grid gap-4 md:gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => {
            const image = PlaceHolderImages.find(p => p.id === product.images[0]);
            return (
              <Card key={product.id} className="overflow-hidden">
                <CardHeader className="p-0 border-b">
                  {image && (
                    <Image
                      alt={product.title}
                      className="aspect-square w-full object-cover"
                      height="300"
                      src={image.imageUrl}
                      width="300"
                      data-ai-hint={image.imageHint}
                    />
                  )}
                </CardHeader>
                <CardContent className="p-4 grid gap-1">
                  <CardTitle className="text-base">{product.title}</CardTitle>
                  <div className="flex justify-between items-baseline">
                    <span className="text-lg font-bold">${product.price.toFixed(2)}</span>
                    <span className="text-sm text-muted-foreground line-through">${product.mrp.toFixed(2)}</span>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-between items-center p-4 pt-0">
                  <Badge variant={product.stock > 0 ? "outline" : "destructive"}>
                    {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
                  </Badge>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button aria-haspopup="true" size="icon" variant="ghost">
                        <MoreHorizontal className="h-4 w-4" />
                        <span className="sr-only">Toggle menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem onClick={() => handleEdit(product)}>Edit</DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive">Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardFooter>
              </Card>
            )
          })}
        </div>
      </div>
      <DialogContent className="sm:max-w-[480px]">
        <ProductForm product={editingProduct} onSave={handleSaveProduct} onCancel={handleCancel} />
      </DialogContent>
    </Dialog>
  )
}
