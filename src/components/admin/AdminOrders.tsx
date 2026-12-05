"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ChevronRight, Search } from "lucide-react";
import type { OrderStatus } from "@/types/order";
import { orderTotals, STATUS_META, timeAgo } from "@/lib/orders";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { StatusPill } from "@/components/orders/StatusPill";
import { useAdminData } from "./AdminData";

const TABS: { id: "all" | OrderStatus; label: string }[] = [
  { id: "all", label: "All" },
  { id: "placed", label: "New" },
  { id: "confirmed", label: "Confirmed" },
  { id: "billed", label: "Billed" },
  { id: "dispatched", label: "Dispatched" },
  { id: "delivered", label: "Delivered" },
  { id: "cancelled", label: "Cancelled" },
];

export function AdminOrders() {
  const { orders, loading, newIds } = useAdminData();
  const params = useSearchParams();
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>(() => {
    const s = params.get("status");
    return TABS.some((t) => t.id === s) ? (s as OrderStatus) : "all";
  });
  const [q, setQ] = useState("");

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return orders.filter(
      (o) =>
        (tab === "all" || o.status === tab) &&
        (!needle ||
          o.number.toLowerCase().includes(needle) ||
          o.customer.shopName.toLowerCase().includes(needle) ||
          o.customer.phone.includes(needle) ||
          o.invoice?.number.toLowerCase().includes(needle)),
    );
  }, [orders, tab, q]);

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-medteal-dark uppercase">Order desk</p>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Orders</h1>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search order, shop, phone, bill no."
            aria-label="Search orders"
            className="h-10 w-full rounded-lg border border-line bg-white pr-3 pl-9 text-sm shadow-card outline-none focus:border-medteal focus:ring-4 focus:ring-medteal/12"
          />
        </div>
      </div>

      <div className="mt-5 flex gap-1 overflow-x-auto border-b border-line [scrollbar-width:none]">
        {TABS.map((t) => {
          const count = t.id === "all" ? orders.length : orders.filter((o) => o.status === t.id).length;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "relative flex shrink-0 items-center gap-2 px-3 py-2.5 text-sm font-medium transition-colors",
                tab === t.id ? "text-navy" : "text-subtle hover:text-ink",
              )}
            >
              {t.label}
              <span
                className={cn(
                  "num rounded px-1.5 text-[11px] font-semibold",
                  tab === t.id ? "bg-navy text-white" : t.id === "placed" && count ? "bg-medteal text-white" : "bg-muted text-subtle",
                )}
              >
                {count}
              </span>
              {tab === t.id && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-medteal" />}
            </button>
          );
        })}
      </div>

      <div className="mt-5 overflow-hidden rounded-xl border border-line bg-white shadow-card">
        <div className="hidden grid-cols-[150px_minmax(0,1.6fr)_110px_130px_120px_120px_28px] gap-4 border-b border-line bg-canvas px-5 py-2.5 text-[11px] font-semibold tracking-wider text-subtle uppercase md:grid">
          <span>Order</span>
          <span>Retailer</span>
          <span className="text-right">Items</span>
          <span className="text-right">Value</span>
          <span>Placed</span>
          <span>Status</span>
          <span />
        </div>
        {loading ? (
          <div className="space-y-2 p-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-14 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <p className="px-5 py-16 text-center text-sm text-subtle">No {tab === "all" ? "" : STATUS_META[tab].label.toLowerCase()} orders{q ? ` matching “${q}”` : ""}.</p>
        ) : (
          <ul className="divide-y divide-line">
            {visible.map((o) => {
              const t = orderTotals(o);
              const isNew = newIds.has(o.id);
              return (
                <li key={o.id}>
                  <Link
                    href={`/admin/orders/${o.id}`}
                    className={cn(
                      "grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-3.5 transition-colors hover:bg-canvas md:grid-cols-[150px_minmax(0,1.6fr)_110px_130px_120px_120px_28px]",
                      isNew && "bg-mint/60",
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <span className="num font-heading text-sm font-bold text-navy">{o.number}</span>
                      {isNew && <span className="rounded bg-medteal px-1.5 py-px text-[10px] font-bold text-white">NEW</span>}
                    </div>
                    <div className="min-w-0 max-md:order-3 max-md:col-span-2">
                      <p className="truncate text-sm font-medium text-ink">{o.customer.shopName}</p>
                      <p className="num truncate text-xs text-subtle">
                        {o.customer.phone}
                        {o.invoice ? ` · Bill ${o.invoice.number}` : ""}
                      </p>
                    </div>
                    <p className="num hidden text-right text-sm text-ink md:block">
                      {t.itemCount} <span className="text-subtle">/ {t.totalQty}</span>
                    </p>
                    <p className="num text-right text-sm font-bold text-navy max-md:order-2">{formatINR(t.payable)}</p>
                    <p className="hidden text-xs text-subtle md:block">{timeAgo(o.createdAt)}</p>
                    <div className="max-md:order-4">
                      <StatusPill status={o.status} pulse={o.status === "placed"} />
                    </div>
                    <ChevronRight className="hidden size-4 text-subtle md:block" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
