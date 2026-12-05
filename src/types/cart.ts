import type { Medicine } from "./medicine";

/** What we persist: only ids and quantities (in packs). */
export interface StoredCartItem {
  id: string;
  qty: number;
}

export interface CartLine {
  medicine: Medicine;
  qty: number;
}
