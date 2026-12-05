import type { GstRate, Medicine } from "./medicine";

export interface CustomerDetails {
  shopName: string;
  ownerName: string;
  phone: string;
  address: string;
  gstin: string;
  pan: string;
  drugLicence: string;
  drugLicence2: string;
  /** Optional outstanding balance before this bill (for "Party Closing Balance") */
  previousBalance: string;
}

export interface InvoiceMeta {
  number: string;
  /** ISO timestamp */
  createdAt: string;
}

export interface InvoiceLine {
  srNo: number;
  medicine: Medicine;
  qty: number;
  mrp: number;
  rate: number;
  discountPct: number;
  gstRate: GstRate;
  gross: number;
  discount: number;
  taxable: number;
  gst: number;
  amount: number;
}

export interface GstSlabSummary {
  rate: GstRate;
  taxable: number;
  cgst: number;
  sgst: number;
  totalTax: number;
}

export interface InvoiceTotals {
  lines: InvoiceLine[];
  itemCount: number;
  totalQty: number;
  mrpValue: number;
  subtotal: number;
  totalDiscount: number;
  taxable: number;
  slabs: GstSlabSummary[];
  totalTax: number;
  grandTotal: number;
  roundOff: number;
  payable: number;
  /** MRP value minus payable — the retailer's margin headroom */
  marginVsMrp: number;
}
