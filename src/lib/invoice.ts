import type { InvoiceLine, InvoiceMeta } from "@/types/invoice";
import type { Medicine } from "@/types/medicine";

/** Seller details as printed on the Merk Medical Agency bill. */
export const SELLER = {
  name: "Merk Medical Agency",
  addressLines: [
    "C/7, Third Floor, Bansidar Compound, Out Side Dariyapur Darwaja,",
    "Bardolpura, Ahmedabad-380004.mo.9904310783,9924235983",
  ],
  gstNo: "24agvpp6804g1z1",
  pan: "AGVPP6804G",
  mobiles: "99242 35983 / 99043 10783",
  drugLicence: "20B GJ-ADC-AA/8165 / 21B GJ-ADC-AA/8154",
  jurisdiction: "Ahmedabad",
  billType: "Bill of Supply",
  memoType: "Debit Memo",
  terms: ["Goods once sold will not be taken back or exchanged.", "24% Interest Charged if Payment not received within"],
} as const;

/** Item rows that fit on one bill sheet; longer orders continue on further sheets. */
export const ROWS_PER_SHEET = 16;

/**
 * Column layout of the bill (percent of sheet width), measured from the
 * physical bill. Shared by the on-screen/print sheet and the PDF.
 */
export const BILL_COLUMNS = [
  { key: "sr", label: "Sr.", width: 2.4, align: "right" },
  { key: "mfg", label: "M.F.G", width: 6.9, align: "left" },
  { key: "desc", label: "Description", width: 21.6, align: "left" },
  { key: "hsn", label: "HSN No", width: 7.6, align: "left" },
  { key: "pack", label: "Pack", width: 6.4, align: "left" },
  { key: "batch", label: "Batch No", width: 12.4, align: "left" },
  { key: "mrp", label: "M.R.P", width: 7.4, align: "right" },
  { key: "exp", label: "Exp.", width: 4.4, align: "center" },
  { key: "qty", label: "Qty.", width: 4.4, align: "right" },
  { key: "free", label: "Free", width: 3.7, align: "center" },
  { key: "rate", label: "Rate", width: 9.0, align: "right" },
  { key: "dis", label: "Dis%", width: 4.3, align: "center" },
  { key: "amount", label: "Amount", width: 9.5, align: "right" },
] as const;

/** Short manufacturer code for the M.F.G column, e.g. "Sun Pharma" → "SUN". */
export function mfgCode(manufacturer: string): string {
  const clean = manufacturer.toUpperCase().replace(/[.'’]/g, "").trim();
  if (clean.length <= 9) return clean;
  return clean.split(/\s+/)[0].slice(0, 9);
}

/** Pack as written on the bill: "1x15" → "1*15", "100 ml" → "1*100ML". */
export function packLabel(m: Pick<Medicine, "packSize">): string {
  const s = m.packSize.trim();
  const strip = s.match(/^(\d+)\s*x\s*(\d+)$/i);
  if (strip) return `${strip[1]}*${strip[2]}`;
  const unit = s.match(/^([\d.]+)\s*([a-z]+)$/i);
  if (unit) return `1*${unit[1]}${unit[2].toLowerCase() === "tab" ? "" : unit[2].toUpperCase()}`;
  return s.toUpperCase();
}

/** Illustrative HSN codes (3004 = medicaments in measured doses). */
export function hsnCode(m: Pick<Medicine, "category">): string {
  return m.category === "vitamins" ? "300450" : "300490";
}

/** Bill amount column = Qty × Rate (before discount), as on the physical bill. */
export const billLineAmount = (l: InvoiceLine) => l.gross;

export function chunkLines(lines: InvoiceLine[], size = ROWS_PER_SHEET): InvoiceLine[][] {
  if (lines.length === 0) return [[]];
  const pages: InvoiceLine[][] = [];
  for (let i = 0; i < lines.length; i += size) pages.push(lines.slice(i, i + size));
  return pages;
}

/** Demo invoice number in the bill's style, e.g. S1205. Call only in the browser. */
export function generateInvoiceMeta(now = new Date()): InvoiceMeta {
  return { number: `S${Math.floor(1000 + Math.random() * 9000)}`, createdAt: now.toISOString() };
}

export function invoiceFileName(meta: InvoiceMeta): string {
  return `Merk-Medical-Agency-Bill-${meta.number.replace(/[^\w-]+/g, "-")}.pdf`;
}
