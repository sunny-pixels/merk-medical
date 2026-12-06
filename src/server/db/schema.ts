import { bigint, index, integer, jsonb, numeric, pgEnum, pgTable, serial, text, timestamp, uuid } from "drizzle-orm/pg-core";
import type { CustomerDetails } from "@/types/invoice";
import { user } from "./auth-schema";

export * from "./auth-schema";

const money = (name: string) => numeric(name, { precision: 12, scale: 2, mode: "number" }).notNull();
const ts = (name: string) => timestamp(name, { withTimezone: true, mode: "string" });

export const orderStatus = pgEnum("order_status", ["placed", "confirmed", "billed", "dispatched", "delivered", "cancelled"]);

/** Shop details for a customer account — printed on the bill. */
export const customerProfiles = pgTable("customer_profiles", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  shopName: text("shop_name").notNull(),
  ownerName: text("owner_name").default("").notNull(),
  phone: text("phone").notNull(),
  address: text("address").notNull(),
  gstin: text("gstin").default("").notNull(),
  pan: text("pan").default("").notNull(),
  drugLicence: text("drug_licence").default("").notNull(),
  drugLicence2: text("drug_licence2").default("").notNull(),
  createdAt: ts("created_at").defaultNow().notNull(),
  updatedAt: ts("updated_at").defaultNow().notNull(),
});

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    number: text("number").notNull().unique(),
    customerId: text("customer_id")
      .notNull()
      .references(() => user.id, { onDelete: "restrict" }),
    /** Party details snapshot as they'll be printed on this bill */
    customer: jsonb("customer").$type<CustomerDetails>().notNull(),
    note: text("note").default("").notNull(),
    status: orderStatus("status").default("placed").notNull(),
    invoiceNumber: text("invoice_number").unique(),
    invoiceCreatedAt: ts("invoice_created_at"),
    cancelReason: text("cancel_reason"),
    createdAt: ts("created_at").defaultNow().notNull(),
    updatedAt: ts("updated_at").defaultNow().notNull(),
  },
  (t) => [index("orders_customer_idx").on(t.customerId), index("orders_status_idx").on(t.status), index("orders_created_idx").on(t.createdAt)],
);

export const orderItems = pgTable(
  "order_items",
  {
    id: serial("id").primaryKey(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    medicineId: text("medicine_id").notNull(),
    qty: integer("qty").notNull(),
    mrp: money("mrp"),
    rate: money("rate"),
    discountPct: money("discount_pct"),
    gstRate: integer("gst_rate").notNull(),
    batch: text("batch").default("").notNull(),
    expiry: text("expiry").default("").notNull(),
    originalRate: money("original_rate"),
    originalQty: integer("original_qty").notNull(),
  },
  (t) => [index("order_items_order_idx").on(t.orderId)],
);

export const orderEvents = pgTable(
  "order_events",
  {
    id: serial("id").primaryKey(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    /** an order status, or "updated" for edits */
    status: text("status").notNull(),
    byRole: text("by_role").notNull(),
    note: text("note"),
    at: ts("at").defaultNow().notNull(),
  },
  (t) => [index("order_events_order_idx").on(t.orderId)],
);

/** Atomic running numbers: "order" → ORD-1001…, "invoice" → S{INVOICE_START}… */
export const counters = pgTable("counters", {
  name: text("name").primaryKey(),
  value: bigint("value", { mode: "number" }).notNull(),
});
