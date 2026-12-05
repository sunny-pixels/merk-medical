import type { StoredCartItem } from "@/types/cart";
import type { CustomerDetails } from "@/types/invoice";
import { MEDICINE_MAP } from "@/data/medicines";
import { createPersistentStore, STORAGE_KEYS } from "./storage";

const isCart = (v: unknown): v is StoredCartItem[] =>
  Array.isArray(v) &&
  v.every(
    (i) =>
      typeof i === "object" && i !== null && typeof i.id === "string" && typeof i.qty === "number" && i.id in MEDICINE_MAP,
  );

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
