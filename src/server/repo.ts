import "server-only";
import { desc, eq, inArray, sql } from "drizzle-orm";
import type { CustomerDetails } from "@/types/invoice";
import type { GstRate } from "@/types/medicine";
import type { Order, OrderEvent, OrderItem } from "@/types/order";
import { db, schema, type Database } from "./db";
import { HttpError } from "./errors";

type Tx = Parameters<Parameters<Database["transaction"]>[0]>[0];
const { orders, orderItems, orderEvents, counters } = schema;

/** Atomically take the next value of a running number (created at `start` on first use). */
export async function nextCounter(tx: Tx, name: string, start: number): Promise<number> {
  await tx.insert(counters).values({ name, value: start - 1 }).onConflictDoNothing();
  const [row] = await tx
    .update(counters)
    .set({ value: sql`${counters.value} + 1` })
    .where(eq(counters.name, name))
    .returning({ value: counters.value });
  return row.value;
}

export const invoiceStart = () => {
  const n = parseInt(process.env.INVOICE_START ?? "", 10);
  return Number.isFinite(n) && n > 0 ? n : 1;
};

type OrderRow = typeof orders.$inferSelect;
type ItemRow = typeof orderItems.$inferSelect;
type EventRow = typeof orderEvents.$inferSelect;

function toOrder(o: OrderRow, items: ItemRow[], events: EventRow[]): Order {
  return {
    id: o.id,
    number: o.number,
    customerId: o.customerId,
    customer: o.customer,
    note: o.note,
    status: o.status,
    items: items
      .sort((a, b) => a.position - b.position)
      .map<OrderItem>((i) => ({
        medicineId: i.medicineId,
        qty: i.qty,
        mrp: i.mrp,
        rate: i.rate,
        discountPct: i.discountPct,
        gstRate: i.gstRate as GstRate,
        batch: i.batch,
        expiry: i.expiry,
        originalRate: i.originalRate,
        originalQty: i.originalQty,
      })),
    history: events
      .sort((a, b) => a.id - b.id)
      .map<OrderEvent>((e) => ({
        status: e.status as OrderEvent["status"],
        by: e.byRole as OrderEvent["by"],
        at: new Date(e.at).toISOString(),
        note: e.note ?? undefined,
      })),
    invoice: o.invoiceNumber ? { number: o.invoiceNumber, createdAt: new Date(o.invoiceCreatedAt!).toISOString() } : undefined,
    cancelReason: o.cancelReason ?? undefined,
    createdAt: new Date(o.createdAt).toISOString(),
    updatedAt: new Date(o.updatedAt).toISOString(),
  };
}

async function hydrate(conn: Database | Tx, rows: OrderRow[]): Promise<Order[]> {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const [items, events] = await Promise.all([
    conn.select().from(orderItems).where(inArray(orderItems.orderId, ids)),
    conn.select().from(orderEvents).where(inArray(orderEvents.orderId, ids)),
  ]);
  return rows.map((r) =>
    toOrder(
      r,
      items.filter((i) => i.orderId === r.id),
      events.filter((e) => e.orderId === r.id),
    ),
  );
}

/** Newest first. Customers pass their own id; admins see everything (latest 500). */
export async function listOrders(customerId?: string): Promise<Order[]> {
  const base = db.select().from(orders);
  const rows = await (customerId ? base.where(eq(orders.customerId, customerId)) : base).orderBy(desc(orders.createdAt)).limit(500);
  return hydrate(db, rows);
}

export async function getOrder(id: string): Promise<Order | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const rows = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  return (await hydrate(db, rows))[0] ?? null;
}

const itemValues = (orderId: string, items: OrderItem[]) =>
  items.map((i, position) => ({
    orderId,
    position,
    medicineId: i.medicineId,
    qty: i.qty,
    mrp: i.mrp,
    rate: i.rate,
    discountPct: i.discountPct,
    gstRate: i.gstRate,
    batch: i.batch,
    expiry: i.expiry,
    originalRate: i.originalRate,
    originalQty: i.originalQty,
  }));

export async function createOrder(customerId: string, customer: CustomerDetails, items: OrderItem[], note: string): Promise<Order> {
  return db.transaction(async (tx) => {
    const n = await nextCounter(tx, "order", 1001);
    const [row] = await tx.insert(orders).values({ number: `ORD-${n}`, customerId, customer, note, status: "placed" }).returning();
    await tx.insert(orderItems).values(itemValues(row.id, items));
    await tx.insert(orderEvents).values({ orderId: row.id, status: "placed", byRole: "customer", at: row.createdAt });
    return (await hydrate(tx, [row]))[0];
  });
}

/**
 * Lock an order row, let `mutate` change it in memory (may allocate counters via tx),
 * then persist status/fields, replace its items and append any new history events — all-or-nothing.
 */
export async function updateOrder(id: string, mutate: (order: Order, tx: Tx) => Promise<void> | void): Promise<Order> {
  return db.transaction(async (tx) => {
    const rows = await tx.select().from(orders).where(eq(orders.id, id)).for("update");
    if (!rows.length) throw new HttpError(404, "Order not found");
    const order = (await hydrate(tx, rows))[0];
    const seen = order.history.length;
    const itemsBefore = JSON.stringify(order.items);

    await mutate(order, tx);

    await tx
      .update(orders)
      .set({
        customer: order.customer,
        status: order.status,
        invoiceNumber: order.invoice?.number ?? null,
        invoiceCreatedAt: order.invoice?.createdAt ?? null,
        cancelReason: order.cancelReason ?? null,
        updatedAt: order.updatedAt,
      })
      .where(eq(orders.id, id));
    if (JSON.stringify(order.items) !== itemsBefore) {
      await tx.delete(orderItems).where(eq(orderItems.orderId, id));
      await tx.insert(orderItems).values(itemValues(id, order.items));
    }
    const fresh = order.history.slice(seen);
    if (fresh.length) {
      await tx.insert(orderEvents).values(fresh.map((e) => ({ orderId: id, status: e.status, byRole: e.by, note: e.note ?? null, at: e.at })));
    }
    const saved = await tx.select().from(orders).where(eq(orders.id, id));
    return (await hydrate(tx, saved))[0];
  });
}

