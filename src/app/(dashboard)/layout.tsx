

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LineChart,
  Package,
  ShoppingCart,
  MessageSquare,
  Star,
  Tag,
  Settings,
  User as UserIcon,
  CircleDollarSign,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Toaster } from '@/components/ui/toaster';
import { useAuth } from '@/context/auth-context';

const navItems = [
  { href: '/dashboard', icon: LineChart, label: 'Dashboard' },
  { href: '/dashboard/orders', icon: ShoppingCart, label: 'Orders' },
  { href: '/dashboard/products', icon: Package, label: 'Products' },
  { href: '/dashboard/promotions', icon: Tag, label: 'Promotions' },
  { href: '/dashboard/payouts', icon: CircleDollarSign, label: 'Payouts' },
  { href: '/dashboard/reviews', icon: Star, label: 'Reviews' },
  { href: '/dashboard/support', icon: MessageSquare, label: 'Support' },
  { href: '/dashboard/profile', icon: UserIcon, label: 'Profile' },
  { href: '/dashboard/settings', icon: Settings, label: 'Settings' },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { logout } = useAuth();
  
  // If we are on the login page, we don't want to show the dashboard layout
  if (pathname === '/dashboard/login') {
    return <>{children}</>;
  }

  return (
    <div className="container py-12">
        <div className="grid md:grid-cols-[240px_1fr] gap-12">
            <aside className="flex flex-col gap-2">
                <nav className="grid gap-1">
                    {navItems.map((item) => (
                        <Link
                            key={item.label}
                            href={item.href}
                            className={cn(
                            'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary',
                            pathname === item.href && 'bg-muted text-primary'
                            )}
                        >
                            <item.icon className="h-4 w-4" />
                            {item.label}
                        </Link>
                    ))}
                </nav>
                 <button
                    onClick={logout}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-destructive transition-colors hover:bg-destructive/10"
                >
                    <LogOut className="h-4 w-4" />
                    Log Out
                </button>
            </aside>
            <main>{children}</main>
        </div>
        <Toaster />
    </div>
  );
}
