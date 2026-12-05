import type { CartLine } from "@/types/cart";
import type { Order, OrderStatus } from "@/types/order";
import { MEDICINE_MAP } from "@/data/medicines";
import { calculateInvoice } from "./calculations";

/** Order items → cart lines with the order's (possibly admin-edited) prices, for the shared billing maths. */
export function orderToCartLines(order: Pick<Order, "items">): CartLine[] {
  return order.items.flatMap((i) => {
    const base = MEDICINE_MAP[i.medicineId];
    if (!base) return [];
    return [
      {
        medicine: { ...base, mrp: i.mrp, rate: i.rate, tradeDiscount: i.discountPct, gstRate: i.gstRate, batch: i.batch, expiry: i.expiry },
        qty: i.qty,
      },
    ];
  });
}

export const orderTotals = (order: Pick<Order, "items">) => calculateInvoice(orderToCartLines(order));

/** Tracking steps shown to customers and admins (cancelled is handled separately). */
export const STATUS_STEPS: Exclude<OrderStatus, "cancelled">[] = ["placed", "confirmed", "billed", "dispatched", "delivered"];

export const STATUS_META: Record<OrderStatus, { label: string; customerText: string; pill: string; dot: string }> = {
  placed: { label: "Placed", customerText: "Order received — Merk Medical is reviewing it", pill: "bg-brand-soft text-brand", dot: "bg-brand" },
  confirmed: { label: "Confirmed", customerText: "Prices & stock confirmed", pill: "bg-[#eef0fb] text-[#4b52b8]", dot: "bg-[#5b62c9]" },
  billed: { label: "Billed", customerText: "Bill generated, packing your order", pill: "bg-warning-soft text-warning", dot: "bg-warning" },
  dispatched: { label: "Dispatched", customerText: "On the way to your shop", pill: "bg-mint text-medteal-dark", dot: "bg-medteal" },
  delivered: { label: "Delivered", customerText: "Delivered", pill: "bg-success-soft text-success", dot: "bg-success" },
  cancelled: { label: "Cancelled", customerText: "Order cancelled", pill: "bg-danger-soft text-danger", dot: "bg-danger" },
};

export const ACTIVE_STATUSES: OrderStatus[] = ["placed", "confirmed", "billed", "dispatched"];

export function timeAgo(iso: string, now = Date.now()): string {
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (s < 45) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hr${h > 1 ? "s" : ""} ago`;
  const d = Math.round(h / 24);
  return `${d} day${d > 1 ? "s" : ""} ago`;
}

export function statusTime(order: Order, status: OrderStatus): string | undefined {
  return [...order.history].reverse().find((h) => h.status === status)?.at;
}
