"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ArrowRight, ClipboardCheck, FileText, IndianRupee, Inbox, Loader2, RotateCcw, Truck } from "lucide-react";
import type { Order } from "@/types/order";
import { api } from "@/lib/api";
import { orderTotals, STATUS_META, timeAgo } from "@/lib/orders";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { StatusPill } from "@/components/orders/StatusPill";
import { useAdminData } from "./AdminData";

const isToday = (iso?: string) => !!iso && new Date(iso).toDateString() === new Date().toDateString();

export function AdminDashboard() {
  const { orders, loading, newIds, refresh } = useAdminData();
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const stats = useMemo(() => {
    const by = (s: Order["status"]) => orders.filter((o) => o.status === s);
    const billedToday = orders.filter((o) => isToday(o.invoice?.createdAt));
    return {
      placed: by("placed"),
      confirmed: by("confirmed"),
      dispatched: by("dispatched"),
      billedTodayValue: billedToday.reduce((a, o) => a + orderTotals(o).payable, 0),
      billedTodayCount: billedToday.length,
    };
  }, [orders]);

  const activity = useMemo(
    () =>
      orders
        .flatMap((o) => o.history.map((h) => ({ ...h, order: o })))
        .sort((a, b) => +new Date(b.at) - +new Date(a.at))
        .slice(0, 8),
    [orders],
  );

  const queue = [...stats.placed].reverse().concat(stats.confirmed);

  const reset = async () => {
    setResetting(true);
    try {
      await api("/api/admin/reset", { method: "POST" });
      await refresh();
      toast.success("Demo data reset");
      setResetOpen(false);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-medteal-dark uppercase">Merk Medical Agency</p>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Order desk</h1>
        </div>
        <button
          type="button"
          onClick={() => setResetOpen(true)}
          className="flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-xs font-semibold text-subtle shadow-card hover:text-ink"
        >
          <RotateCcw className="size-3.5" /> Reset demo data
        </button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Kpi icon={Inbox} label="New orders to review" value={String(stats.placed.length)} tone="brand" href="/admin/orders?status=placed" pulse={newIds.size > 0} />
        <Kpi icon={ClipboardCheck} label="Confirmed · awaiting bill" value={String(stats.confirmed.length)} tone="indigo" href="/admin/orders?status=confirmed" />
        <Kpi icon={Truck} label="Out for delivery" value={String(stats.dispatched.length)} tone="teal" href="/admin/orders?status=dispatched" />
        <Kpi icon={IndianRupee} label={`Billed today (${stats.billedTodayCount})`} value={formatINR(stats.billedTodayValue)} tone="navy" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <section className="rounded-xl border border-line bg-white shadow-card">
          <header className="flex items-center justify-between border-b border-line px-5 py-4">
            <div>
              <h2 className="text-base font-bold">Needs your action</h2>
              <p className="text-xs text-subtle">New orders first, then confirmed orders waiting for a bill</p>
            </div>
            <Link href="/admin/orders" className="text-sm font-semibold text-brand hover:underline">
              All orders
            </Link>
          </header>
          {loading ? (
            <div className="space-y-2 p-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-16 animate-pulse rounded-lg bg-muted" />
              ))}
            </div>
          ) : queue.length === 0 ? (
            <p className="px-5 py-12 text-center text-sm text-subtle">All caught up — no orders waiting.</p>
          ) : (
            <ul className="divide-y divide-line">
              {queue.map((o) => {
                const t = orderTotals(o);
                const isNew = newIds.has(o.id);
                return (
                  <li key={o.id}>
                    <Link
                      href={`/admin/orders/${o.id}`}
                      className={cn("flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-canvas", isNew && "bg-mint/60")}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="num font-heading text-sm font-bold text-navy">{o.number}</p>
                          <StatusPill status={o.status} pulse={o.status === "placed"} />
                          {isNew && <span className="rounded bg-medteal px-1.5 py-px text-[10px] font-bold text-white">NEW</span>}
                        </div>
                        <p className="truncate text-sm text-ink">{o.customer.shopName}</p>
                        <p className="num text-xs text-subtle">
                          {t.itemCount} items · {t.totalQty} packs · {timeAgo(o.createdAt)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="num text-sm font-bold text-navy">{formatINR(t.payable)}</p>
                        <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-brand">
                          {o.status === "placed" ? "Review" : "Generate bill"} <ArrowRight className="size-3.5" />
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-line bg-white shadow-card">
          <header className="border-b border-line px-5 py-4">
            <h2 className="text-base font-bold">Recent activity</h2>
          </header>
          <ol className="space-y-0 px-5 py-3">
            {activity.map((a, i) => (
              <li key={`${a.order.id}-${i}`} className="flex gap-3 py-2">
                <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", a.status === "updated" ? "bg-subtle" : STATUS_META[a.status].dot)} />
                <div className="min-w-0 text-sm">
                  <p className="text-ink">
                    <Link href={`/admin/orders/${a.order.id}`} className="num font-semibold text-navy hover:underline">
                      {a.order.number}
                    </Link>{" "}
                    {a.status === "updated" ? "edited" : STATUS_META[a.status].label.toLowerCase()}
                    {a.by === "customer" ? ` by ${a.order.customer.shopName}` : ""}
                  </p>
                  <p className="text-xs text-subtle">
                    {timeAgo(a.at)}
                    {a.note ? ` · ${a.note}` : ""}
                  </p>
                </div>
              </li>
            ))}
            {!loading && activity.length === 0 && <li className="py-8 text-center text-sm text-subtle">No activity yet</li>}
          </ol>
        </section>
      </div>

      <div className="mt-6 flex items-start gap-3 rounded-xl border border-line bg-white p-4 text-sm text-subtle shadow-card">
        <FileText className="mt-0.5 size-4 shrink-0 text-medteal-dark" />
        <p>
          Tip: open the storefront in another window (or on a phone on the same Wi-Fi), sign in as a retailer and place an order — it appears here within
          a few seconds.
        </p>
      </div>

      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
        <AlertDialogContent className="bg-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading text-navy">Reset demo data?</AlertDialogTitle>
            <AlertDialogDescription>All orders are replaced with the original 3 sample orders and demo accounts are restored.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="bg-white">
            <button type="button" onClick={() => setResetOpen(false)} className="h-9 rounded-lg border border-line px-4 text-sm font-semibold text-ink hover:bg-canvas">
              Keep data
            </button>
            <button
              type="button"
              onClick={reset}
              disabled={resetting}
              className="flex h-9 items-center gap-2 rounded-lg bg-danger px-4 text-sm font-semibold text-white hover:bg-danger/90 disabled:opacity-60"
            >
              {resetting && <Loader2 className="size-4 animate-spin" />} Reset
            </button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

const TONES = {
  brand: "bg-brand-soft text-brand",
  indigo: "bg-[#eef0fb] text-[#4b52b8]",
  teal: "bg-mint text-medteal-dark",
  navy: "bg-navy text-white",
} as const;

function Kpi({
  icon: Icon,
  label,
  value,
  tone,
  href,
  pulse,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  tone: keyof typeof TONES;
  href?: string;
  pulse?: boolean;
}) {
  const body = (
    <>
      <span className={cn("relative flex size-10 items-center justify-center rounded-lg", TONES[tone])}>
        <Icon className="size-5" />
        {pulse && <span className="absolute -top-1 -right-1 size-3 animate-ping rounded-full bg-medteal" />}
      </span>
      <p className="num mt-4 font-heading text-2xl font-extrabold text-navy sm:text-3xl">{value}</p>
      <p className="mt-0.5 text-xs font-medium text-subtle">{label}</p>
    </>
  );
  const cls = "block rounded-xl border border-line bg-white p-4 shadow-card transition-all sm:p-5";
  return href ? (
    <Link href={href} className={cn(cls, "hover:-translate-y-px hover:shadow-lift")}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}
