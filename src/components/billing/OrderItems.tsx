"use client";

import { ClipboardList, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import type { InvoiceLine } from "@/types/invoice";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/format";
import { MedicinePack } from "@/components/medicines/MedicinePack";
import { QuantityStepper } from "@/components/medicines/QuantityStepper";
import { StockBadge } from "@/components/medicines/StockBadge";

/** Editable order summary (screen only). */
export function OrderItems({ lines }: { lines: InvoiceLine[] }) {
  const { increment, decrement, setQty, remove } = useCart();
  return (
    <section id="order-items" className="scroll-mt-28 rounded-xl border border-line bg-white shadow-card">
      <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-lg bg-mint text-medteal-dark">
            <ClipboardList className="size-4.5" />
          </span>
          <div>
            <h2 className="text-base font-bold">Order summary</h2>
            <p className="text-xs text-subtle">Edit quantities — totals and the invoice update instantly</p>
          </div>
        </div>
        <Link href="/medicines" className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-brand hover:bg-brand-soft">
          <Plus className="size-4" /> <span className="hidden sm:inline">Add items</span>
        </Link>
      </header>

      <div className="hidden grid-cols-[minmax(0,1fr)_118px_86px_70px_96px_36px] gap-3 border-b border-line bg-canvas px-5 py-2.5 text-[11px] font-semibold tracking-wider text-subtle uppercase md:grid">
        <span>Medicine</span>
        <span className="text-center">Qty (packs)</span>
        <span className="text-right">Rate</span>
        <span className="text-center">Disc / GST</span>
        <span className="text-right">Amount</span>
        <span />
      </div>
      <ul className="divide-y divide-line">
        {lines.map((l) => {
          const m = l.medicine;
          return (
            <li key={m.id} className="grid grid-cols-[56px_1fr] gap-x-3 gap-y-3 px-5 py-4 md:grid-cols-[minmax(0,1fr)_118px_86px_70px_96px_36px] md:items-center">
              <div className="col-span-2 flex min-w-0 gap-3 md:col-span-1">
                <MedicinePack medicine={m} size="sm" className="size-14 shrink-0" />
                <div className="min-w-0">
                  <p className="truncate font-heading text-sm font-bold text-navy">{m.name}</p>
                  <p className="truncate text-xs text-subtle">
                    {m.manufacturer} · {m.packing}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-subtle">
                    <span className="num rounded bg-canvas px-1.5 py-px">Batch {m.batch}</span>
                    <span className="num rounded bg-canvas px-1.5 py-px">Exp {m.expiry}</span>
                    {m.stock === "low_stock" && <StockBadge status={m.stock} />}
                  </p>
                </div>
              </div>
              <div className="col-span-2 flex items-center justify-between gap-3 md:contents">
                <div className="md:flex md:justify-center">
                  <QuantityStepper
                    size="sm"
                    value={l.qty}
                    onIncrement={() => increment(m.id)}
                    onDecrement={() => decrement(m.id)}
                    onChange={(n) => setQty(m.id, n)}
                    label={`${m.name} quantity`}
                  />
                </div>
                <div className="hidden text-right md:block">
                  <p className="num text-sm font-medium text-ink">{formatINR(l.rate)}</p>
                  <p className="num text-[11px] text-subtle line-through">{formatINR(l.mrp)}</p>
                </div>
                <div className="hidden text-center text-xs md:block">
                  <p className="num font-medium text-medteal-dark">{l.discountPct ? `${l.discountPct}%` : "—"}</p>
                  <p className="num text-subtle">{l.gstRate}% GST</p>
                </div>
                <div className="text-right">
                  <p className="num text-sm font-bold text-navy">{formatINR(l.amount)}</p>
                  <p className="num text-[11px] text-subtle md:hidden">
                    {l.qty} × {formatINR(l.rate)} · {l.gstRate}% GST
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => remove(m.id)}
                  className="flex size-8 items-center justify-center rounded-md text-subtle transition-colors hover:bg-danger-soft hover:text-danger"
                  aria-label={`Remove ${m.name}`}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
