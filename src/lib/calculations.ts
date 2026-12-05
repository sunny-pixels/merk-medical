/**
 * Centralised billing maths — used by the cart summary, the on-screen invoice,
 * the print layout and the PDF generator so every surface shows identical numbers.
 *
 * Model (per line, all amounts in INR):
 *   gross     = rate × qty
 *   discount  = gross × tradeDiscount%
 *   taxable   = gross − discount
 *   gst       = taxable × gstRate%   (split equally into CGST + SGST for intra-state supply)
 *   amount    = taxable + gst
 *
 * GST slabs and discounts come from each product's (illustrative) configuration —
 * this prototype does not produce a verified tax invoice.
 */
import type { CartLine } from "@/types/cart";
import type { GstRate } from "@/types/medicine";
import type { GstSlabSummary, InvoiceLine, InvoiceTotals } from "@/types/invoice";

export const BILLING_CONFIG = {
  /** Supported illustrative GST slabs */
  gstSlabs: [0, 5, 12, 18] as GstRate[],
  /** Intra-state supply → CGST + SGST. Set false for IGST. */
  intraState: true,
  /** Round the grand total to the nearest rupee */
  roundToRupee: true,
  /** Quantity guard rails (packs) */
  minQty: 1,
  maxQty: 999,
} as const;

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export function clampQty(qty: number): number {
  if (!Number.isFinite(qty)) return BILLING_CONFIG.minQty;
  return Math.min(BILLING_CONFIG.maxQty, Math.max(BILLING_CONFIG.minQty, Math.floor(qty)));
}

export function calculateLine(line: CartLine, srNo: number): InvoiceLine {
  const { medicine, qty } = line;
  const gross = round2(medicine.rate * qty);
  const discount = round2((gross * medicine.tradeDiscount) / 100);
  const taxable = round2(gross - discount);
  const gst = round2((taxable * medicine.gstRate) / 100);
  return {
    srNo,
    medicine,
    qty,
    mrp: medicine.mrp,
    rate: medicine.rate,
    discountPct: medicine.tradeDiscount,
    gstRate: medicine.gstRate,
    gross,
    discount,
    taxable,
    gst,
    amount: round2(taxable + gst),
  };
}

export function calculateInvoice(cart: CartLine[]): InvoiceTotals {
  const lines = cart.map((l, i) => calculateLine(l, i + 1));

  const slabMap = new Map<GstRate, GstSlabSummary>();
  for (const l of lines) {
    const slab = slabMap.get(l.gstRate) ?? { rate: l.gstRate, taxable: 0, cgst: 0, sgst: 0, totalTax: 0 };
    slab.taxable = round2(slab.taxable + l.taxable);
    slab.totalTax = round2(slab.totalTax + l.gst);
    slabMap.set(l.gstRate, slab);
  }
  const slabs = [...slabMap.values()]
    .map((s) => {
      const half = round2(s.totalTax / 2);
      return BILLING_CONFIG.intraState ? { ...s, cgst: half, sgst: round2(s.totalTax - half) } : s;
    })
    .sort((a, b) => a.rate - b.rate);

  const sum = (pick: (l: InvoiceLine) => number) => round2(lines.reduce((acc, l) => acc + pick(l), 0));

  const subtotal = sum((l) => l.gross);
  const totalDiscount = sum((l) => l.discount);
  const taxable = sum((l) => l.taxable);
  const totalTax = sum((l) => l.gst);
  const grandTotal = round2(taxable + totalTax);
  const payable = BILLING_CONFIG.roundToRupee ? Math.round(grandTotal) : grandTotal;
  const mrpValue = sum((l) => l.mrp * l.qty);

  return {
    lines,
    itemCount: lines.length,
    totalQty: lines.reduce((acc, l) => acc + l.qty, 0),
    mrpValue,
    subtotal,
    totalDiscount,
    taxable,
    slabs,
    totalTax,
    grandTotal,
    roundOff: round2(payable - grandTotal),
    payable,
    marginVsMrp: round2(mrpValue - payable),
  };
}
