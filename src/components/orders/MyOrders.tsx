"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ChevronRight, PackageOpen, RefreshCw } from "lucide-react";
import type { Order } from "@/types/order";
import { usePoll } from "@/hooks/use-poll";
import { ACTIVE_STATUSES, orderTotals, STATUS_META, STATUS_STEPS, timeAgo } from "@/lib/orders";
import { formatDateTime, formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { StatusPill } from "./StatusPill";

const TABS = [
  { id: "active", label: "Active", test: (o: Order) => ACTIVE_STATUSES.includes(o.status) },
  { id: "completed", label: "Delivered", test: (o: Order) => o.status === "delivered" },
  { id: "cancelled", label: "Cancelled", test: (o: Order) => o.status === "cancelled" },
  { id: "all", label: "All", test: () => true },
] as const;

export function MyOrders() {
  const { data, loading } = usePoll<{ orders: Order[] }>("/api/orders", 4000);
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("active");
  const orders = useMemo(() => data?.orders ?? [], [data]);
  const visible = orders.filter(TABS.find((t) => t.id === tab)!.test);

  return (
    <div className="container-page py-8 lg:py-10">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-medteal-dark uppercase">My account</p>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">My orders</h1>
        </div>
        <p className="flex items-center gap-1.5 text-xs text-subtle">
          <RefreshCw className="size-3.5" /> Status updates automatically
        </p>
      </div>

      <div className="mt-6 flex gap-1 overflow-x-auto border-b border-line [scrollbar-width:none]">
        {TABS.map((t) => {
          const count = orders.filter(t.test).length;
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
              <span className={cn("num rounded px-1.5 text-[11px] font-semibold", tab === t.id ? "bg-navy text-white" : "bg-muted text-subtle")}>{count}</span>
              {tab === t.id && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-medteal" />}
            </button>
          );
        })}
      </div>

      {loading && !data ? (
        <div className="mt-6 space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-xl bg-white" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-xl border border-dashed border-[#cfd8e3] bg-white px-6 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-mint text-medteal-dark">
            <PackageOpen className="size-7" />
          </span>
          <h2 className="mt-4 text-lg font-bold">No {tab === "all" ? "" : TABS.find((t) => t.id === tab)!.label.toLowerCase()} orders</h2>
          <p className="mt-1 max-w-sm text-sm text-subtle">Orders you place appear here with live tracking.</p>
          <Link href="/medicines" className="mt-5 inline-flex h-10 items-center rounded-lg bg-navy px-5 text-sm font-semibold text-white hover:bg-navy-700">
            Browse medicines
          </Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {visible.map((o) => (
            <OrderCard key={o.id} order={o} />
          ))}
        </ul>
      )}
    </div>
  );
}

function OrderCard({ order: o }: { order: Order }) {
  const totals = orderTotals(o);
  const step = STATUS_STEPS.indexOf(o.status as (typeof STATUS_STEPS)[number]);
  return (
    <li>
      <Link
        href={`/account/orders/${o.id}`}
        className="group block rounded-xl border border-line bg-white p-4 shadow-card transition-all hover:-translate-y-px hover:border-[#d3dce7] hover:shadow-lift sm:p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <p className="num font-heading text-base font-bold text-navy">{o.number}</p>
              <StatusPill status={o.status} pulse={o.status === "placed"} />
            </div>
            <p className="num mt-0.5 text-xs text-subtle">
              Placed {formatDateTime(o.createdAt)} · {timeAgo(o.updatedAt)} update
            </p>
          </div>
          <div className="text-right">
            <p className="num font-heading text-lg font-extrabold text-navy">{formatINR(totals.payable)}</p>
            <p className="text-[11px] text-subtle">
              {totals.itemCount} products · {totals.totalQty} packs{o.invoice ? ` · Bill ${o.invoice.number}` : ""}
            </p>
          </div>
        </div>
        <p className="mt-3 truncate text-sm text-ink">{STATUS_META[o.status].customerText}</p>
        {o.status !== "cancelled" && (
          <div className="mt-3 flex items-center gap-1.5">
            {STATUS_STEPS.map((s, i) => (
              <span key={s} className={cn("h-1.5 flex-1 rounded-full", i <= step ? "bg-medteal" : "bg-line")} />
            ))}
            <ChevronRight className="ml-2 size-4 text-subtle transition-transform group-hover:translate-x-0.5" />
          </div>
        )}
      </Link>
    </li>
  );
}
