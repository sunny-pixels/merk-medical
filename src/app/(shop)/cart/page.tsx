import type { Metadata } from "next";
import { PlaceOrderView } from "@/components/orders/PlaceOrderView";

export const metadata: Metadata = {
  title: "Review & place order",
  description: "Review your cart and place your wholesale order with Merk Medical.",
};

export default function CartPage() {
  return <PlaceOrderView />;
}
