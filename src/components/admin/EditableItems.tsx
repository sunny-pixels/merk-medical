"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import type { GstRate } from "@/types/medicine";
import type { OrderItem } from "@/types/order";
import { MEDICINE_MAP } from "@/data/medicines";
import { BILLING_CONFIG, calculateLine } from "@/lib/calculations";
import { orderToCartLines } from "@/lib/orders";
import { formatAmount, formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { MedicinePack } from "@/components/medicines/MedicinePack";

const cellBase =
  "num h-8 w-full rounded-md border bg-white px-2 text-right text-[13px] text-ink outline-none transition-colors focus:border-medteal focus:ring-2 focus:ring-medteal/15";

/** Numeric input that edits freely and commits on blur / Enter. */
function NumCell({
  value,
  onCommit,
  changed,
  label,
  decimals = 2,
  min = 0,
  max = 1_000_000,
}: {
  value: number;
  onCommit: (n: number) => void;
  changed?: boolean;
  label: string;
  decimals?: number;
  min?: number;
  max?: number;
}) {
  const [text, setText] = useState<string | null>(null);
  return (
    <input
      inputMode="decimal"
      aria-label={label}
      value={text ?? (decimals ? value.toFixed(decimals) : String(value))}
      onFocus={(e) => {
        setText(String(value));
        requestAnimationFrame(() => e.target.select());
      }}
      onChange={(e) => setText(e.target.value.replace(/[^\d.]/g, ""))}
      onBlur={() => {
        const n = parseFloat(text ?? "");
        if (Number.isFinite(n)) onCommit(Math.min(max, Math.max(min, decimals ? n : Math.round(n))));
        setText(null);
      }}
      onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
      className={cn(cellBase, changed ? "border-warning/50 bg-warning-soft" : "border-line")}
    />
  );
}

function TextCell({ value, onChange, changed, label, placeholder }: { value: string; onChange: (v: string) => void; changed?: boolean; label: string; placeholder?: string }) {
  return (
    <input
      aria-label={label}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value.toUpperCase())}
      className={cn(cellBase, "text-left uppercase", changed ? "border-warning/50 bg-warning-soft" : "border-line")}
    />
  );
}

/**
 * Admin line editor: batch, expiry, MRP, rate, discount, GST and quantity per item.
 * Cells differing from the saved order are highlighted; rate/qty also show what the customer ordered.
 */
export function EditableItems({
  items,
  saved,
  onChange,
}: {
  items: OrderItem[];
  saved: OrderItem[];
  onChange: (items: OrderItem[]) => void;
}) {
  const lines = orderToCartLines({ items });
  const set = (id: string, patch: Partial<OrderItem>) => onChange(items.map((i) => (i.medicineId === id ? { ...i, ...patch } : i)));
  const remove = (id: string) => onChange(items.filter((i) => i.medicineId !== id));

  return (
    <div className="overflow-x-auto">
      <table className="num w-full min-w-[980px] text-[13px]">
        <thead>
          <tr className="border-b border-line bg-canvas text-[11px] font-semibold tracking-wider text-subtle uppercase">
            <th className="px-4 py-2.5 text-left">Medicine</th>
            <th className="w-28 px-1.5 py-2.5 text-left">Batch</th>
            <th className="w-20 px-1.5 py-2.5 text-left">Exp.</th>
            <th className="w-24 px-1.5 py-2.5 text-right">MRP</th>
            <th className="w-24 px-1.5 py-2.5 text-right">Rate</th>
            <th className="w-20 px-1.5 py-2.5 text-right">Disc %</th>
            <th className="w-20 px-1.5 py-2.5 text-right">GST</th>
            <th className="w-20 px-1.5 py-2.5 text-right">Qty</th>
            <th className="w-28 px-3 py-2.5 text-right">Amount</th>
            <th className="w-10" />
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {items.map((it, idx) => {
            const m = MEDICINE_MAP[it.medicineId];
            const prev = saved.find((s) => s.medicineId === it.medicineId);
            const line = lines[idx] ? calculateLine(lines[idx], idx + 1) : null;
            const diff = <K extends keyof OrderItem>(k: K) => !prev || prev[k] !== it[k];
            return (
              <tr key={it.medicineId} className="align-top">
                <td className="px-4 py-2.5">
                  <div className="flex gap-2.5">
                    {m && <MedicinePack medicine={m} size="sm" className="size-10 shrink-0" />}
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-navy">{m?.name ?? it.medicineId}</p>
                      <p className="truncate text-[11px] text-subtle">
                        {m?.manufacturer} · {m?.packing}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-1.5 py-2.5">
                  <TextCell label="Batch" value={it.batch} changed={diff("batch")} onChange={(v) => set(it.medicineId, { batch: v.slice(0, 20) })} />
                </td>
                <td className="px-1.5 py-2.5">
                  <TextCell
                    label="Expiry"
                    placeholder="MM/YY"
                    value={it.expiry}
                    changed={diff("expiry")}
                    onChange={(v) => set(it.medicineId, { expiry: v.replace(/[^\d/]/g, "").slice(0, 5) })}
                  />
                </td>
                <td className="px-1.5 py-2.5">
                  <NumCell label="MRP" value={it.mrp} changed={diff("mrp")} min={0.01} onCommit={(n) => set(it.medicineId, { mrp: n })} />
                </td>
                <td className="px-1.5 py-2.5">
                  <NumCell label="Rate" value={it.rate} changed={diff("rate")} min={0.01} onCommit={(n) => set(it.medicineId, { rate: n })} />
                  {it.rate !== it.originalRate && <p className="mt-0.5 text-right text-[10px] text-subtle">ordered at {formatAmount(it.originalRate)}</p>}
                </td>
                <td className="px-1.5 py-2.5">
                  <NumCell label="Discount %" value={it.discountPct} changed={diff("discountPct")} max={100} onCommit={(n) => set(it.medicineId, { discountPct: n })} />
                </td>
                <td className="px-1.5 py-2.5">
                  <select
                    aria-label="GST rate"
                    value={it.gstRate}
                    onChange={(e) => set(it.medicineId, { gstRate: Number(e.target.value) as GstRate })}
                    className={cn(cellBase, "pr-1", diff("gstRate") ? "border-warning/50 bg-warning-soft" : "border-line")}
                  >
                    {BILLING_CONFIG.gstSlabs.map((g) => (
                      <option key={g} value={g}>
                        {g}%
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-1.5 py-2.5">
                  <NumCell
                    label="Quantity"
                    value={it.qty}
                    decimals={0}
                    min={BILLING_CONFIG.minQty}
                    max={BILLING_CONFIG.maxQty}
                    changed={diff("qty")}
                    onCommit={(n) => set(it.medicineId, { qty: n })}
                  />
                  {it.qty !== it.originalQty && <p className="mt-0.5 text-right text-[10px] text-subtle">ordered {it.originalQty}</p>}
                </td>
                <td className="px-3 py-2.5 text-right">
                  <p className="pt-1.5 font-semibold text-navy">{line ? formatINR(line.amount) : "—"}</p>
                  {line && <p className="text-[10px] text-subtle">incl. GST {formatAmount(line.gst)}</p>}
                </td>
                <td className="py-2.5 pr-3">
                  <button
                    type="button"
                    onClick={() => remove(it.medicineId)}
                    disabled={items.length === 1}
                    title={items.length === 1 ? "An order needs at least one item — cancel the order instead" : "Remove item"}
                    className="mt-0.5 flex size-7 items-center justify-center rounded-md text-subtle hover:bg-danger-soft hover:text-danger disabled:opacity-30"
                    aria-label={`Remove ${m?.name}`}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Read-only lines once an order is confirmed. */
export function ReadOnlyItems({ items }: { items: OrderItem[] }) {
  const lines = orderToCartLines({ items });
  return (
    <div className="overflow-x-auto">
      <table className="num w-full min-w-[760px] text-[13px]">
        <thead>
          <tr className="border-b border-line bg-canvas text-[11px] font-semibold tracking-wider text-subtle uppercase">
            <th className="px-4 py-2.5 text-left">Medicine</th>
            <th className="px-2 py-2.5 text-left">Batch / Exp.</th>
            <th className="px-2 py-2.5 text-right">MRP</th>
            <th className="px-2 py-2.5 text-right">Rate</th>
            <th className="px-2 py-2.5 text-right">Disc / GST</th>
            <th className="px-2 py-2.5 text-right">Qty</th>
            <th className="px-4 py-2.5 text-right">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {lines.map((l, idx) => {
            const it = items[idx];
            const c = calculateLine(l, idx + 1);
            return (
              <tr key={it.medicineId}>
                <td className="px-4 py-2.5">
                  <p className="font-semibold text-navy">{l.medicine.name}</p>
                  <p className="text-[11px] text-subtle">
                    {l.medicine.manufacturer} · {l.medicine.packing}
                  </p>
                </td>
                <td className="px-2 py-2.5 text-[12px]">
                  {it.batch} <span className="text-subtle">· {it.expiry}</span>
                </td>
                <td className="px-2 py-2.5 text-right text-subtle">{formatAmount(it.mrp)}</td>
                <td className="px-2 py-2.5 text-right">
                  {formatAmount(it.rate)}
                  {it.rate !== it.originalRate && <span className="block text-[10px] text-warning">was {formatAmount(it.originalRate)}</span>}
                </td>
                <td className="px-2 py-2.5 text-right text-[12px]">
                  {it.discountPct ? `${it.discountPct}%` : "—"} / {it.gstRate}%
                </td>
                <td className="px-2 py-2.5 text-right font-semibold">
                  {it.qty}
                  {it.qty !== it.originalQty && <span className="block text-[10px] font-normal text-warning">was {it.originalQty}</span>}
                </td>
                <td className="px-4 py-2.5 text-right font-semibold text-navy">{formatINR(c.amount)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
