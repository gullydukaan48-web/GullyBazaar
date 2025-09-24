export type Order = {
  id: string;
  customerName: string;
  customerEmail: string;
  items: {
    productName: string;
    quantity: number;
    price: number;
  }[];
  total: number;
  status: 'placed' | 'confirmed' | 'prepared' | 'out_for_delivery' | 'delivered' | 'cancelled';
  date: string;
};

export type Product = {
  id: string;
  title: string;
  description: string;
  price: number;
  mrp: number;
  category: string;
  stock: number;
  images: string[];
  videos?: string[];
  details?: ProductDetails;
};

export type ProductDetails = {
    keyFeatures?: string[];
    gender?: 'Men' | 'Women' | 'Unisex' | 'Kids';
    type?: string;
    colorFamily?: string;
    size?: string;
    fabric?: string;
    fabricComposition?: string;
    color?: string;
    design?: string;
    washCare?: string;
    returnPolicy?: string;
    unit?: string;
    manufacturer?: string;
    marketer?: string;
    countryOfOrigin?: string;
};

export type SalesData = {
  month: string;
  totalSales: number;
};

export type Promotion = {
  id: string;
  title: string;
  description: string;
  discount: number;
  type: 'percentage' | 'fixed';
  status: 'active' | 'inactive';
};

export type Review = {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  date: string;
  productName: string;
  orderId: string;
  refundStatus?: 'offered' | 'processed' | 'ignored' | 'none';
  refundAmount?: number;
};
