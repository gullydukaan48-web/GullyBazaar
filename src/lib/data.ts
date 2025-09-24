import { type Order, type Product, type SalesData, type Promotion, type Review, type Payout } from '@/lib/types';

export const salesData: SalesData[] = [
  { month: 'Jan', totalSales: Math.floor(Math.random() * 5000) + 1000 },
  { month: 'Feb', totalSales: Math.floor(Math.random() * 5000) + 1000 },
  { month: 'Mar', totalSales: Math.floor(Math.random() * 5000) + 1000 },
  { month: 'Apr', totalSales: Math.floor(Math.random() * 5000) + 1000 },
  { month: 'May', totalSales: Math.floor(Math.random() * 5000) + 1000 },
  { month: 'Jun', totalSales: Math.floor(Math.random() * 5000) + 1000 },
  { month: 'Jul', totalSales: Math.floor(Math.random() * 5000) + 1000 },
  { month: 'Aug', totalSales: Math.floor(Math.random() * 5000) + 1000 },
  { month: 'Sep', totalSales: Math.floor(Math.random() * 5000) + 1000 },
  { month: 'Oct', totalSales: Math.floor(Math.random() * 5000) + 1000 },
  { month: 'Nov', totalSales: Math.floor(Math.random() * 5000) + 1000 },
  { month: 'Dec', totalSales: Math.floor(Math.random() * 5000) + 1000 },
];

export const orders: Order[] = [
  {
    id: 'ORD001',
    customerName: 'Aarav Sharma',
    customerEmail: 'aarav.sharma@example.com',
    items: [{ productName: 'Red Saree', quantity: 1, price: 2499 }],
    total: 2499,
    status: 'delivered',
    date: '2023-10-23',
  },
  {
    id: 'ORD002',
    customerName: 'Diya Patel',
    customerEmail: 'diya.patel@example.com',
    items: [{ productName: 'Blue Kurta', quantity: 2, price: 1200 }],
    total: 2400,
    status: 'out_for_delivery',
    date: '2023-10-28',
  },
  {
    id: 'ORD003',
    customerName: 'Vihaan Singh',
    customerEmail: 'vihaan.singh@example.com',
    items: [{ productName: 'Green Lehenga', quantity: 1, price: 4500 }],
    total: 4500,
    status: 'confirmed',
    date: '2023-10-29',
  },
  {
    id: 'ORD004',
    customerName: 'Ananya Gupta',
    customerEmail: 'ananya.gupta@example.com',
    items: [{ productName: 'Yellow Sharara', quantity: 1, price: 3200 }],
    total: 3200,
    status: 'placed',
    date: '2023-10-30',
  },
  {
    id: 'ORD005',
    customerName: 'Ishaan Kumar',
    customerEmail: 'ishaan.kumar@example.com',
    items: [{ productName: 'Black Sherwani', quantity: 1, price: 5000 }],
    total: 5000,
    status: 'cancelled',
    date: '2023-10-25',
  },
];

export const products: Product[] = [
  {
    id: 'prod_001',
    title: 'Occasion Saree - Red',
    description: 'A beautiful red saree for special occasions. Made from pure silk.',
    category: 'Sarees',
    images: ['1'],
    videos: [],
    variants: [
      { id: 'var_001_1', color: 'Red', size: 'One Size', stock: 10, price: 2499, mrp: 3999 }
    ],
    details: {
      gender: 'Women',
      fabric: 'Silk',
      color: 'Red',
      countryOfOrigin: 'India'
    }
  },
  {
    id: 'prod_002',
    title: 'Casual Kurta - Blue',
    description: 'A comfortable blue cotton kurta for daily wear.',
    category: 'Kurtas',
    images: ['2'],
    videos: [],
    variants: [
        { id: 'var_002_1', size: 'M', color: 'Blue', stock: 15, price: 1200, mrp: 1800 },
        { id: 'var_002_2', size: 'L', color: 'Blue', stock: 10, price: 1200, mrp: 1800 },
    ],
    details: {
      gender: 'Men',
      fabric: 'Cotton',
      color: 'Blue',
      countryOfOrigin: 'India'
    }
  },
  {
    id: 'prod_003',
    title: 'Wedding Lehenga - Green',
    description: 'An exquisite green lehenga for weddings. Heavily embroidered.',
    category: 'Lehengas',
    images: ['3'],
    videos: [],
    variants: [
      { id: 'var_003_1', size: 'S', color: 'Green', stock: 5, price: 4500, mrp: 7000 }
    ],
    details: {
      gender: 'Women',
      fabric: 'Georgette',
      color: 'Green',
      countryOfOrigin: 'India'
    }
  },
  {
    id: 'prod_004',
    title: 'Party Sharara - Yellow',
    description: 'A vibrant yellow sharara perfect for parties.',
    category: 'Shararas',
    images: ['4'],
    videos: [],
    variants: [
      { id: 'var_004_1', size: 'M', color: 'Yellow', stock: 10, price: 3200, mrp: 4500 },
      { id: 'var_004_2', size: 'L', color: 'Yellow', stock: 5, price: 3200, mrp: 4500 }
    ],
    details: {
      gender: 'Women',
      fabric: 'Crepe',
      color: 'Yellow',
      countryOfOrigin: 'India'
    }
  },
  {
    id: 'prod_005',
    title: 'Groom Sherwani - Black',
    description: 'A classic black sherwani for the groom.',
    category: 'Sherwanis',
    images: ['5'],
    videos: [],
    variants: [
      { id: 'var_005_1', size: 'L', color: 'Black', stock: 4, price: 5000, mrp: 8000 },
      { id: 'var_005_2', size: 'XL', color: 'Black', stock: 4, price: 5000, mrp: 8000 }
    ],
    details: {
      gender: 'Men',
      fabric: 'Velvet',
      color: 'Black',
      countryOfOrigin: 'India'
    }
  },
];

export const promotions: Promotion[] = [
    { id: 'PROMO001', title: 'Diwali Special', description: 'Get 20% off on all sarees.', discount: 20, type: 'percentage', status: 'active' },
    { id: 'PROMO002', title: 'New Year Sale', description: 'Flat ₹500 off on orders above ₹2000.', discount: 500, type: 'fixed', status: 'active' },
    { id: 'PROMO003', title: 'Holi Dhamaka', description: '10% off on all kurtas.', discount: 10, type: 'percentage', status: 'inactive' },
];

export const reviews: Review[] = [
    { id: 'REV001', customerName: 'Priya Mehta', rating: 5, comment: 'Absolutely stunning saree! The quality is amazing.', date: '2023-10-25', productName: 'Occasion Saree - Red', orderId: 'ORD001', refundStatus: 'none', replies: [] },
    { id: 'REV002', customerName: 'Rohan Joshi', rating: 4, comment: 'Good quality kurta, very comfortable.', date: '2023-10-29', productName: 'Casual Kurta - Blue', orderId: 'ORD002', refundStatus: 'none', replies: [] },
    { id: 'REV003', customerName: 'Sneha Reddy', rating: 2, comment: 'The lehenga is beautiful but the color is slightly different from the picture.', date: '2023-11-01', productName: 'Wedding Lehenga - Green', orderId: 'ORD003', refundStatus: 'none', replies: [] },
    { id: 'REV004', customerName: 'Aditya Rao', rating: 5, comment: 'Perfect fit and great fabric. Highly recommended!', date: '2023-11-02', productName: 'Groom Sherwani - Black', orderId: 'ORD005', refundStatus: 'none', replies: [] },
    { id: 'REV005', customerName: 'Anika Desai', rating: 1, comment: 'The sharara arrived damaged. Very disappointed.', date: '2023-11-03', productName: 'Party Sharara - Yellow', orderId: 'ORD004', refundStatus: 'offered', refundAmount: 500, replies: [] },
];

export const payouts: Payout[] = [
  { id: 'PAY001', date: '2023-11-01', amount: 12500, status: 'completed', method: 'Bank Transfer' },
  { id: 'PAY002', date: '2023-10-25', amount: 9800, status: 'completed', method: 'Bank Transfer' },
  { id: 'PAY003', date: '2023-10-18', amount: 15200, status: 'completed', method: 'Bank Transfer' },
  { id: 'PAY004', date: '2023-10-11', amount: 8900, status: 'failed', method: 'Bank Transfer' },
  { id: 'PAY005', date: '2023-10-04', amount: 11200, status: 'completed', method: 'Bank Transfer' },
]
