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
