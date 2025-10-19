
import type { GeoPoint } from 'firebase/firestore';

export type StatusHistory = {
  status: Order['status'];
  timestamp: string; // ISO date string
}

export type Order = {
  id: string;
  customerId: string;
  customerName: string; // Denormalized for easy display
  dukaanId: string;
  deliveryPartnerId?: string;
  deliveryPartnerName?: string;

  items: CartItem[];
  total: number;
  status: 'placed' | 'confirmed' | 'prepared' | 'out_for_delivery' | 'delivered' | 'cancelled' | 'rejected';
  statusHistory: StatusHistory[];
  date: string; // ISO date string
  shippingAddress: Address;
  isAvailable?: boolean; // New field for available jobs
  paymentMethod: 'cod' | 'card' | 'upi';
  paymentStatus: 'pending' | 'completed' | 'failed';
};

export type Variant = {
  id: string;
  size?: string;
  color?: string;
  stock: number;
  price: number;
  mrp: number;
};

export type ProductDetails = {
    keyFeatures?: string[];
    gender?: 'Men' | 'Women' | 'Unisex' | 'Kids';
    type?: string;
    colorFamily?: string;
    // size is now part of variants
    fabric?: string;
    fabricComposition?: string;
    color?: string; // This can be a general color, while variants have specific colors
    design?: string;
    washCare?: string;
    returnPolicy?: string;
    unit?: string;
    manufacturer?: string;
    marketer?: string;
    countryOfOrigin?: string;
};

export type Product = {
  id: string;
  dukaanId?: string; // To know which store it belongs to
  pincode?: string; // To associate product with a location
  title: string;
  description:string;
  category: string;
  images: string[]; // These will now be GCS URLs or placeholder IDs
  videos?: string[]; // These will now be GCS URLs
  details?: ProductDetails;
  variants: Variant[];
  rating?: number; // Add rating to product
  reviewCount?: number; // Add review count
};

export type Category = {
    name: string;
    slug: string;
    imageUrl: string;
    hint: string;
    subcategories: string[];
};

export type SalesData = {
  month: string;
  totalSales: number;
};

export type Promotion = {
  id: string;
  dukaanId: string; // Field to associate promotion with a dukaan
  title: string;
  description: string;
  discount: number;
  type: 'percentage' | 'fixed';
  status: 'active' | 'inactive';
};

export type ReviewReply = {
  author: 'vendor' | 'customer';
  content: string;
  date: string;
  type: 'public' | 'private';
}

export type Review = {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  date: string;
  productName: string;
  orderId: string;
  dukaanId?: string;
  refundStatus?: 'offered' | 'processed' | 'ignored' | 'none';
  refundAmount?: number;
  replies: ReviewReply[];
};

export type Payout = {
  id: string;
  date: string;
  amount: number;
  status: 'completed' | 'pending' | 'failed';
  method: string;
  orderIds?: string[];
  vendorId?: string;
};

export type CartItem = {
    id: string; // Combination of productId and variantId
    productId: string;
    variantId: string;
    title: string;
    size?: string;
    color?: string;
    price: number;
    mrp: number;
    image: string;
    imageHint: string;
    quantity: number;
    stock: number;
    dukaanId?: string; // To know which store it belongs to
}

export type Address = {
    name: string;
    address: string;
    city: string;
    pincode: string;
    phone: string;
}

export type UserType = 'customer' | 'dukaan' | 'delivery' | 'admin';

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  pincode: string;
  type: UserType;
  // Vehicle details for delivery partners
  vehicleType?: 'bike' | 'scooter' | 'bicycle';
  licensePlate?: string;
  isAvailable?: boolean; // For delivery partners
  liveLocation?: GeoPoint; // Use Firestore GeoPoint
  // Store name for dukaan partners
  storeName?: string;
  addresses: Address[];
  cart: CartItem[];
  // For notifications
  hasUnreadNotifications?: boolean;
}

export type Notification = {
  id: string;
  userId: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  link?: string;
};

export type ChatMessage = {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  timestamp: string; // ISO string
};

    
