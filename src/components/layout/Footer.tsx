import Link from "next/link";
import { FileBadge, MapPin, Phone } from "lucide-react";
import { CATEGORIES } from "@/data/categories";
import { SELLER } from "@/lib/invoice";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer data-print="hide" className="mt-auto bg-navy text-white/70">
      <div className="container-page grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo inverted />
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            A faster way for pharmacies and retailers to search, order and bill wholesale medicines — from catalogue to print-ready invoice in minutes.
          </p>
        </div>
        <div>
          <h4 className="font-heading text-sm font-bold tracking-wide text-white">Ordering</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link className="hover:text-white" href="/medicines">Medicine catalogue</Link></li>
            <li><Link className="hover:text-white" href="/medicines?view=list">Quick order list</Link></li>
            <li><Link className="hover:text-white" href="/account/orders" prefetch={false}>My orders</Link></li>
            <li><Link className="hover:text-white" href="/medicines?sort=discount">Best discounts</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-heading text-sm font-bold tracking-wide text-white">Categories</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            {CATEGORIES.slice(0, 6).map((c) => (
              <li key={c.id}>
                <Link className="hover:text-white" href={`/medicines?category=${c.id}`}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="font-heading text-sm font-bold tracking-wide text-white">Contact</h4>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-2.5"><MapPin className="mt-0.5 size-4 shrink-0 text-medteal" />C/7, Third Floor, Bansidar Compound, Out Side Dariyapur Darwaja, Bardolpura, Ahmedabad-380004</li>
            <li className="flex gap-2.5"><Phone className="mt-0.5 size-4 shrink-0 text-medteal" />{SELLER.mobiles}</li>
            <li className="flex gap-2.5"><FileBadge className="mt-0.5 size-4 shrink-0 text-medteal" />GST No. {SELLER.gstNo.toUpperCase()}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© MERK Medical. Frontend prototype.</p>
          <p>All product names, prices, stock, batch and tax details shown are illustrative and not verified commercial data.</p>
        </div>
      </div>
    </footer>
  );
}
