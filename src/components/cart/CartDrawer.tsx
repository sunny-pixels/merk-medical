"use client";

import Link from "next/link";
import { ArrowRight, Receipt } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/format";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { CartItem } from "./CartItem";
import { EmptyCart } from "./EmptyCart";

export function CartDrawer() {
  const { drawerOpen, setDrawerOpen, lines, totals } = useCart();
  const close = () => setDrawerOpen(false);

  return (
    <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
      <SheetContent side="right" className="w-full gap-0 bg-white p-0 sm:max-w-md">
        <SheetHeader className="border-b border-line px-5 py-4">
          <SheetTitle className="font-heading text-lg font-bold text-navy">Current order</SheetTitle>
          <SheetDescription className="text-xs">
            {lines.length ? `${lines.length} products · ${totals.totalQty} packs` : "No products added yet"}
          </SheetDescription>
        </SheetHeader>

        {lines.length === 0 ? (
          <EmptyCart compact onNavigate={close} />
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
              {lines.map((l) => (
                <CartItem key={l.medicine.id} line={l} />
              ))}
            </ul>
            <div className="border-t border-line bg-canvas px-5 py-4">
              <dl className="space-y-1.5 text-sm">
                <Row label="Subtotal (at rate)" value={formatINR(totals.subtotal)} />
                {totals.totalDiscount > 0 && <Row label="Trade discount" value={`− ${formatINR(totals.totalDiscount)}`} accent />}
                <Row label="GST" value={formatINR(totals.totalTax)} />
                {totals.roundOff !== 0 && <Row label="Round off" value={formatINR(totals.roundOff)} />}
              </dl>
              <div className="mt-3 flex items-baseline justify-between border-t border-line pt-3">
                <span className="text-sm font-semibold text-ink">Estimated total</span>
                <span className="num font-heading text-2xl font-extrabold text-navy">{formatINR(totals.payable)}</span>
              </div>
              <Link
                href="/cart"
                onClick={close}
                className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-navy text-sm font-semibold text-white transition-colors hover:bg-navy-700"
              >
                <Receipt className="size-4" /> Review & place order <ArrowRight className="size-4" />
              </Link>
              <button type="button" onClick={close} className="mt-2 h-10 w-full rounded-lg text-sm font-semibold text-brand hover:bg-white">
                Continue shopping
              </button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex justify-between">
      <dt className="text-subtle">{label}</dt>
      <dd className={accent ? "num font-medium text-medteal-dark" : "num font-medium text-ink"}>{value}</dd>
    </div>
  );
}
