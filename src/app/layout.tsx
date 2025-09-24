
import type {Metadata} from 'next';
import './globals.css';
import { cn } from '@/lib/utils';
import { Inter } from 'next/font/google';
import { SettingsProvider } from '@/context/settings-context';
import { Toaster } from '@/components/ui/toaster';

export const metadata: Metadata = {
  title: 'GullyDukaan',
  description: 'Your neighborhood store, online.',
};

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className={cn("font-body antialiased min-h-screen bg-background", inter.variable)}>
          <SettingsProvider>
            {children}
            <Toaster />
          </SettingsProvider>
      </body>
    </html>
  );
}
