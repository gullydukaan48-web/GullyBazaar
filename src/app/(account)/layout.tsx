
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { User, Package, Map, CreditCard, Shield, HelpCircle, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/auth-context';
import { Toaster } from '@/components/ui/toaster';

const navItems = [
  { href: '/account', icon: User, label: 'My Account' },
  { href: '/account/orders', icon: Package, label: 'My Orders' },
  { href: '/account/addresses', icon: Map, label: 'Saved Addresses' },
  { href: '/account/gift-cards', icon: CreditCard, label: 'E-Gift Cards' },
  { href: '/account/faq', icon: HelpCircle, label: 'FAQ\'s' },
  { href: '/account/privacy', icon: Shield, label: 'Account Privacy' },
];

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { logout } = useAuth();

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
