export type CategoryId =
  | "pain-fever"
  | "antibiotics"
  | "allergy-respiratory"
  | "gastro"
  | "diabetes-thyroid"
  | "cardiac"
  | "vitamins"
  | "hydration-first-aid"
  | "skin-care";

export type MedicineForm =
  | "tablet"
  | "capsule"
  | "syrup"
  | "suspension"
  | "sachet"
  | "gel"
  | "cream"
  | "ointment"
  | "inhaler";

export type PackType = "strip" | "bottle" | "tube" | "sachet" | "inhaler";

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

/** Illustrative GST slabs used by the prototype. Configure per product. */
export type GstRate = 0 | 5 | 12 | 18;

export interface Category {
  id: CategoryId;
  name: string;
  short: string;
  description: string;
}

export interface Medicine {
  id: string;
  name: string;
  genericName: string;
  composition: string;
  manufacturer: string;
  category: CategoryId;
  form: MedicineForm;
  /** Human readable packing, e.g. "Strip of 15 tablets" */
  packing: string;
  /** Short packing label for invoices, e.g. "1x15" */
  packSize: string;
  /** Maximum retail price per pack (illustrative) */
  mrp: number;
  /** Wholesale rate per pack, before trade discount (illustrative) */
  rate: number;
  /** Additional trade / scheme discount % applied on the invoice */
  tradeDiscount: number;
  gstRate: GstRate;
  stock: StockStatus;
  /** Prescription-only (Schedule H style) indicator */
  rx: boolean;
  popular?: boolean;
  /** Placeholder batch / expiry — illustrative only */
  batch: string;
  expiry: string;
}
