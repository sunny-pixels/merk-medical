import type { CustomerDetails } from "@/types/invoice";

export type CustomerErrors = Partial<Record<keyof CustomerDetails, string>>;

const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

export function validateCustomer(c: CustomerDetails): CustomerErrors {
  const e: CustomerErrors = {};
  if (!c.shopName.trim()) e.shopName = "Party / shop name is required";
  const digits = c.phone.replace(/\D/g, "");
  if (!digits) e.phone = "Contact number is required";
  else if (digits.length !== 10 && !(digits.length === 12 && digits.startsWith("91"))) e.phone = "Enter a valid 10-digit mobile number";
  if (!c.address.trim()) e.address = "Billing address is required";
  if (c.gstin.trim() && !GSTIN_RE.test(c.gstin.trim().toUpperCase())) e.gstin = "GSTIN format looks incorrect (15 characters)";
  if (c.pan.trim() && !PAN_RE.test(c.pan.trim().toUpperCase())) e.pan = "PAN format looks incorrect (e.g. ABCDE1234F)";
  if (c.previousBalance.trim() && !Number.isFinite(Number(c.previousBalance))) e.previousBalance = "Enter a number, e.g. 46754.00";
  return e;
}
