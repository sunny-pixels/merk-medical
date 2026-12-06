import Link from "next/link";
import { BadgePercent, Boxes, CalendarClock, Keyboard, Printer, RotateCcw } from "lucide-react";
import { SectionHeading } from "./CategorySection";

const BENEFITS = [
  { icon: BadgePercent, title: "Wholesale rates up front", text: "See MRP, wholesale rate, discount % and trade schemes on every product before you add it." },
  { icon: CalendarClock, title: "Batch & expiry visibility", text: "Each invoice line carries batch and expiry fields, ready for your records." },
  { icon: Printer, title: "Proper Merk Medical bill", text: "Every confirmed order is billed on the Merk Medical Agency format and delivered with a printed bill." },
  { icon: Boxes, title: "Built for bulk", text: "Type quantities directly, switch to a dense list view and reorder fast-moving items in seconds." },
  { icon: Keyboard, title: "Keyboard-fast search", text: "Press / to search, use arrow keys to pick a result and add it without touching the mouse." },
  { icon: RotateCcw, title: "Your order is saved", text: "The cart and shop details persist on this device, so a refresh never loses your work." },
];

export function Benefits() {
  return (
    <section className="py-16 lg:py-20">
      <div className="container-page">
        <SectionHeading eyebrow="Why MERK Medical" title="Wholesale ordering, without the busywork" />
        <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-line bg-white text-medteal-dark shadow-card">
                <Icon className="size-5" />
              </span>
              <div>
                <h3 className="font-bold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-subtle">{text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-2xl border border-medteal/20 bg-mint px-6 py-8 sm:px-10 md:flex-row md:items-center">
          <div>
            <h3 className="text-2xl font-extrabold">Ready to place your next order?</h3>
            <p className="mt-1 text-subtle">Build your cart, place the order and follow it live until it reaches your shop.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/medicines" className="inline-flex h-11 items-center rounded-lg bg-navy px-5 text-sm font-semibold text-white hover:bg-navy-700">
              Explore Medicines
            </Link>
            <Link href="/account/orders" prefetch={false} className="inline-flex h-11 items-center rounded-lg border border-navy/15 bg-white px-5 text-sm font-semibold text-navy hover:bg-canvas">
              Track my orders
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
