import type { Metadata } from "next";
import { BillingView } from "@/components/billing/BillingView";

export const metadata: Metadata = {
  title: "Cart & billing",
  description: "Review your wholesale order, add retailer details and generate a print-ready invoice.",
};

export default function CartPage() {
  return <BillingView />;
}
