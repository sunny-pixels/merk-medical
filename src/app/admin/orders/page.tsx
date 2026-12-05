import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminOrders } from "@/components/admin/AdminOrders";

export const metadata: Metadata = { title: "Orders" };

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<div className="p-8"><div className="h-96 animate-pulse rounded-xl bg-white" /></div>}>
      <AdminOrders />
    </Suspense>
  );
}
