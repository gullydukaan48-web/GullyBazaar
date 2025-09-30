
import Link from 'next/link';

export default function PublicFooter() {
  return (
    <footer className="border-t bg-card">
      <div className="container py-12">
        <div className="flex justify-center gap-16">
          <div className="grid gap-4 text-center">
            <h3 className="font-bold text-lg">For Dukaan</h3>
            <ul className="grid gap-2 text-muted-foreground">
              <li><Link href="/register/partner" className="hover:text-primary">Partner With Us</Link></li>
            </ul>
          </div>
          <div className="grid gap-4 text-center">
            <h3 className="font-bold text-lg">For Delivery Partner</h3>
            <ul className="grid gap-2 text-muted-foreground">
              <li><Link href="/register/delivery" className="hover:text-primary">Partner With Us</Link></li>
            </ul>
          </div>
        </div>
      </div>
      <div className="bg-muted/50">
        <div className="container flex flex-col items-center justify-center gap-4 py-6">
          <p className="text-center text-lg font-semibold leading-loose text-foreground">Shop local. Support local. GullyBazaar.</p>
          <p className="text-center text-sm leading-loose text-muted-foreground">&copy; 2024 GullyBazaar. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
