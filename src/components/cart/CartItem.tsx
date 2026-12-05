"use client";

import { X } from "lucide-react";
import type { CartLine } from "@/types/cart";
import { useCart } from "@/context/CartContext";
import { calculateLine } from "@/lib/calculations";
import { formatINR } from "@/lib/format";
import { MedicinePack } from "@/components/medicines/MedicinePack";
import { QuantityStepper } from "@/components/medicines/QuantityStepper";

/** Compact cart row for the drawer. */
export function CartItem({ line }: { line: CartLine }) {
  const { increment, decrement, setQty, remove } = useCart();
  const { medicine: m, qty } = line;
  const calc = calculateLine(line, 0);
  return (
    <li className="flex gap-3 py-4">
      <MedicinePack medicine={m} size="sm" className="size-16 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-heading text-sm font-bold text-navy">{m.name}</p>
            <p className="truncate text-xs text-subtle">
              {m.manufacturer} · {m.packing}
            </p>
          </div>
          <button
            type="button"
            onClick={() => remove(m.id)}
            className="-mt-1 -mr-1 flex size-7 shrink-0 items-center justify-center rounded-md text-subtle hover:bg-danger-soft hover:text-danger"
            aria-label={`Remove ${m.name}`}
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="mt-2 flex items-center justify-between gap-2">
          <QuantityStepper
            size="sm"
            value={qty}
            onIncrement={() => increment(m.id)}
            onDecrement={() => decrement(m.id)}
            onChange={(n) => setQty(m.id, n)}
            label={`${m.name} quantity`}
          />
          <div className="text-right">
            <p className="num text-sm font-bold text-navy">{formatINR(calc.amount)}</p>
            <p className="num text-[11px] text-subtle">
              {qty} × {formatINR(m.rate)} + {m.gstRate}% GST
            </p>
          </div>
        </div>
      </div>
    </li>
  );
}
