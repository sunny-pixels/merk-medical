import "server-only";
import type { CustomerDetails } from "@/types/invoice";
import type { GstRate } from "@/types/medicine";
import type { Order, OrderItem, OrderPatch, OrderStatus, Role } from "@/types/order";
import { MEDICINE_MAP } from "@/data/medicines";
import { BILLING_CONFIG, clampQty, round2 } from "@/lib/calculations";
import { HttpError } from "./errors";
import type { Db, DbUser } from "./seed";

const now = () => new Date().toISOString();
const str = (v: unknown, max = 200) => (typeof v === "string" ? v.slice(0, max) : "");

export function createOrder(db: Db, user: DbUser, body: unknown): Order {
  if (user.role !== "customer" || !user.profile) throw new HttpError(403, "Only customer accounts can place orders");
  const b = (body ?? {}) as { items?: { id?: unknown; qty?: unknown }[]; note?: unknown };
  if (!Array.isArray(b.items) || b.items.length === 0) throw new HttpError(400, "Your order has no items");

  const merged = new Map<string, number>();
  for (const raw of b.items) {
    const id = str(raw?.id, 80);
    const m = MEDICINE_MAP[id];
    if (!m) throw new HttpError(400, `Unknown product: ${id}`);
    if (m.stock === "out_of_stock") throw new HttpError(409, `${m.name} is out of stock`);
    merged.set(id, clampQty((merged.get(id) ?? 0) + Number(raw?.qty)));
  }

  // Prices always come from the server catalogue, never from the client.
  const items: OrderItem[] = [...merged].map(([id, qty]) => {
    const m = MEDICINE_MAP[id];
    return {
      medicineId: id,
      qty,
      mrp: m.mrp,
      rate: m.rate,
      discountPct: m.tradeDiscount,
      gstRate: m.gstRate,
      batch: m.batch,
      expiry: m.expiry,
      originalRate: m.rate,
      originalQty: qty,
    };
  });

  db.counters.order += 1;
  const at = now();
  const order: Order = {
    id: `o_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    number: `ORD-${db.counters.order}`,
    customerId: user.id,
    customer: { ...user.profile },
    items,
    note: str(b.note, 500).trim(),
    status: "placed",
    history: [{ status: "placed", at, by: "customer" }],
    createdAt: at,
    updatedAt: at,
  };
  db.orders.unshift(order);
  return order;
}

const NEXT: Partial<Record<OrderPatch["action"], { from: OrderStatus[]; to: OrderStatus }>> = {
  confirm: { from: ["placed"], to: "confirmed" },
  bill: { from: ["confirmed"], to: "billed" },
  dispatch: { from: ["billed"], to: "dispatched" },
  deliver: { from: ["dispatched"], to: "delivered" },
};

function sanitizeItems(raw: unknown): OrderItem[] {
  if (!Array.isArray(raw) || raw.length === 0) throw new HttpError(400, "An order needs at least one item");
  return raw.map((r: Partial<OrderItem>) => {
    const m = MEDICINE_MAP[str(r?.medicineId, 80)];
    if (!m) throw new HttpError(400, "Unknown product in order");
    const rate = Number(r.rate);
    const mrp = Number(r.mrp);
    const disc = Number(r.discountPct);
    const gst = Number(r.gstRate) as GstRate;
    if (!(rate > 0) || rate > 1_000_000) throw new HttpError(400, `Enter a valid rate for ${m.name}`);
    if (!(mrp > 0)) throw new HttpError(400, `Enter a valid MRP for ${m.name}`);
    if (!(disc >= 0 && disc <= 100)) throw new HttpError(400, `Discount for ${m.name} must be 0–100%`);
    if (!BILLING_CONFIG.gstSlabs.includes(gst)) throw new HttpError(400, `Unsupported GST rate for ${m.name}`);
    return {
      medicineId: m.id,
      qty: clampQty(Number(r.qty)),
      mrp: round2(mrp),
      rate: round2(rate),
      discountPct: round2(disc),
      gstRate: gst,
      batch: str(r.batch, 20).toUpperCase(),
      expiry: str(r.expiry, 7),
      originalRate: Number(r.originalRate) > 0 ? Number(r.originalRate) : m.rate,
      originalQty: Number(r.originalQty) > 0 ? Number(r.originalQty) : clampQty(Number(r.qty)),
    };
  });
}

function sanitizeCustomer(raw: unknown, fallback: CustomerDetails): CustomerDetails {
  if (!raw || typeof raw !== "object") return fallback;
  const c = raw as Record<string, unknown>;
  return {
    shopName: str(c.shopName, 120) || fallback.shopName,
    ownerName: str(c.ownerName, 120),
    phone: str(c.phone, 20),
    address: str(c.address, 400),
    gstin: str(c.gstin, 15).toUpperCase(),
    pan: str(c.pan, 10).toUpperCase(),
    drugLicence: str(c.drugLicence, 40),
    drugLicence2: str(c.drugLicence2, 40),
    previousBalance: str(c.previousBalance, 20),
  };
}

export function applyPatch(db: Db, role: Role, userId: string, order: Order, patch: OrderPatch): Order {
  const at = now();
  const push = (status: Order["history"][number]["status"], note?: string) => order.history.push({ status, at, by: role, note });

  if (role === "customer") {
    if (order.customerId !== userId) throw new HttpError(404, "Order not found");
    if (patch.action !== "cancel") throw new HttpError(403, "Only Merk Medical can change this order");
    if (order.status !== "placed") throw new HttpError(409, "This order is already being processed and can't be cancelled online");
    order.status = "cancelled";
    order.cancelReason = str(patch.reason, 200) || "Cancelled by customer";
    push("cancelled", order.cancelReason);
  } else if (patch.action === "update") {
    if (order.status !== "placed") throw new HttpError(409, "Only new orders can be edited");
    order.items = sanitizeItems(patch.items);
    order.customer = sanitizeCustomer(patch.customer, order.customer);
    push("updated", "Order details updated");
  } else if (patch.action === "cancel") {
    if (!["placed", "confirmed"].includes(order.status)) throw new HttpError(409, "Billed orders can't be cancelled");
    order.status = "cancelled";
    order.cancelReason = str(patch.reason, 200) || "Cancelled by Merk Medical";
    push("cancelled", order.cancelReason);
  } else {
    const step = NEXT[patch.action];
    if (!step) throw new HttpError(400, "Unknown action");
    if (!step.from.includes(order.status)) throw new HttpError(409, `Order is ${order.status}; can't ${patch.action}`);
    if (patch.action === "bill") {
      db.counters.invoice += 1;
      order.invoice = { number: `S${db.counters.invoice}`, createdAt: at };
    }
    order.status = step.to;
    push(step.to, patch.action === "bill" ? `Bill ${order.invoice!.number} generated` : undefined);
  }
  order.updatedAt = at;
  return order;
}

export function sanitizeProfile(raw: unknown, fallback: CustomerDetails): CustomerDetails {
  return sanitizeCustomer(raw, fallback);
}
