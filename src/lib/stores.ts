import type { StoredCartItem } from "@/types/cart";
import type { CustomerDetails, InvoiceMeta } from "@/types/invoice";
import { MEDICINE_MAP } from "@/data/medicines";
import { createPersistentStore, STORAGE_KEYS } from "./storage";

const isCart = (v: unknown): v is StoredCartItem[] =>
  Array.isArray(v) &&
  v.every(
    (i) =>
      typeof i === "object" && i !== null && typeof i.id === "string" && typeof i.qty === "number" && i.id in MEDICINE_MAP,
  );

const isCustomer = (v: unknown): v is CustomerDetails =>
  typeof v === "object" && v !== null && typeof (v as CustomerDetails).shopName === "string";

const isInvoiceMeta = (v: unknown): v is InvoiceMeta | null =>
  v === null ||
  (typeof v === "object" && typeof (v as InvoiceMeta).number === "string" && typeof (v as InvoiceMeta).createdAt === "string");

const EMPTY_CART: StoredCartItem[] = [];

export const EMPTY_CUSTOMER: CustomerDetails = {
  shopName: "",
  ownerName: "",
  phone: "",
  address: "",
  gstin: "",
  pan: "",
  drugLicence: "",
  drugLicence2: "",
  previousBalance: "",
};

export const cartStore = createPersistentStore<StoredCartItem[]>(STORAGE_KEYS.cart, EMPTY_CART, isCart);
export const customerStore = createPersistentStore<CustomerDetails>(STORAGE_KEYS.customer, EMPTY_CUSTOMER, isCustomer);
export const invoiceMetaStore = createPersistentStore<InvoiceMeta | null>(STORAGE_KEYS.invoice, null, isInvoiceMeta);
