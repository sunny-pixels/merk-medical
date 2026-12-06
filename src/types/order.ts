import type { GstRate } from "./medicine";
import type { CustomerDetails, InvoiceMeta } from "./invoice";

export type OrderStatus = "placed" | "confirmed" | "billed" | "dispatched" | "delivered" | "cancelled";
export type Role = "admin" | "customer";

export interface OrderItem {
  medicineId: string;
  qty: number;
  mrp: number;
  rate: number;
  discountPct: number;
  gstRate: GstRate;
  batch: string;
  expiry: string;
  /** Rate at the time the customer placed the order (for "price updated" notes) */
  originalRate: number;
  /** Quantity the customer asked for */
  originalQty: number;
}

export interface OrderEvent {
  status: OrderStatus | "updated";
  at: string;
  by: Role;
  note?: string;
}

export interface Order {
  id: string;
  number: string;
  customerId: string;
  customer: CustomerDetails;
  items: OrderItem[];
  note: string;
  status: OrderStatus;
  history: OrderEvent[];
  invoice?: InvoiceMeta;
  cancelReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicUser {
  id: string;
  email: string;
  role: Role;
  name: string;
  image?: string | null;
  /** Customer shop details; undefined until onboarding is completed */
  profile?: CustomerDetails;
}

export type OrderAction = "update" | "confirm" | "bill" | "dispatch" | "deliver" | "cancel";

export interface OrderPatch {
  action: OrderAction;
  items?: OrderItem[];
  customer?: CustomerDetails;
  reason?: string;
}
