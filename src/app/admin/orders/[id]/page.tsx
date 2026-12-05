import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminOrderDetail, AdminOrderSkeleton } from "@/components/admin/AdminOrderDetail";

export const metadata: Metadata = { title: "Order" };

export default function AdminOrderPage() {
  return (
    <Suspense fallback={<AdminOrderSkeleton />}>
      <AdminOrderDetail />
    </Suspense>
  );
}
