
import Link from 'next/link';

export default function PublicFooter() {
  return (
    <footer className="border-t bg-card">
      <div className="container py-12 grid grid-cols-1 md:grid-cols-3 gap-8 place-items-center">
        <div></div>
        <div>
          <div className="grid grid-cols-2 gap-8">
            <div className="grid gap-4">
              <h3 className="font-bold text-lg">For Dukaan</h3>
              <ul className="grid gap-2 text-muted-foreground">
                <li><Link href="/register/partner" className="hover:text-primary">Partner With Us</Link></li>
                <li><Link href="#" className="hover:text-primary">Apps For You</Link></li>
              </ul>
            </div>
            <div className="grid gap-4">
              <h3 className="font-bold text-lg">For Delivery Partner</h3>
              <ul className="grid gap-2 text-muted-foreground">
                <li><Link href="/register/delivery" className="hover:text-primary">Partner With Us</Link></li>
                <li><Link href="#" className="hover:text-primary">Apps For You</Link></li>
              </ul>
            </div>
          </div>
        </div>
        <div></div>
      </div>
      <div className="bg-muted/50">
        <div className="container flex flex-col items-center justify-center gap-4 py-6 md:h-24 md:flex-row md:py-0">
            <p className="text-center text-sm leading-loose text-muted-foreground">&copy; 2024 GullyBazaar. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
