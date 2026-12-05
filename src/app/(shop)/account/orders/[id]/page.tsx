import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderTracking, OrderTrackingSkeleton } from "@/components/orders/OrderTracking";

export const metadata: Metadata = { title: "Order tracking" };

export default function OrderTrackingPage() {
  return (
    <Suspense fallback={<OrderTrackingSkeleton />}>
      <OrderTracking />
    </Suspense>
  );
}
