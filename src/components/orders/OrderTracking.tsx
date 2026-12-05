"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle2, FileText, Loader2, MessageSquareText, PencilLine, XCircle } from "lucide-react";
import type { Order } from "@/types/order";
import { usePoll } from "@/hooks/use-poll";
import { api } from "@/lib/api";
import { orderTotals, STATUS_META } from "@/lib/orders";
import { formatDate, formatDateTime, formatINR } from "@/lib/format";
import { MEDICINE_MAP } from "@/data/medicines";
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { MedicinePack } from "@/components/medicines/MedicinePack";
import { OrderTimeline } from "./OrderTimeline";
import { PartyCard } from "./PartyCard";
import { StatusPill } from "./StatusPill";

export function OrderTracking() {
  const { id } = useParams<{ id: string }>();
  const justPlaced = useSearchParams().get("placed") === "1";
  const { data, error, loading, setData } = usePoll<{ order: Order }>(`/api/orders/${id}`, 3000);
  const order = data?.order;
  const lastStatus = useRef<string | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  // Notify when Merk Medical moves the order forward.
  useEffect(() => {
    if (!order) return;
    if (lastStatus.current && lastStatus.current !== order.status) {
      toast.success(`${order.number}: ${STATUS_META[order.status].label}`, { description: STATUS_META[order.status].customerText });
    }
    lastStatus.current = order.status;
  }, [order]);

  if (loading && !order) return <OrderTrackingSkeleton />;
  if (error || !order) {
    return (
      <div className="container-page py-16 text-center">
        <h1 className="text-2xl font-extrabold">Order not found</h1>
        <p className="mt-2 text-subtle">{error?.message ?? "This order doesn’t exist or belongs to another account."}</p>
        <Link href="/account/orders" className="mt-6 inline-flex h-10 items-center rounded-lg bg-navy px-5 text-sm font-semibold text-white">
          Back to my orders
        </Link>
      </div>
    );
  }

  const totals = orderTotals(order);
  const priced = ["billed", "dispatched", "delivered"].includes(order.status);
  const changed = order.items.filter((i) => i.rate !== i.originalRate || i.qty !== i.originalQty);

  const cancel = async () => {
    setCancelling(true);
    try {
      const r = await api<{ order: Order }>(`/api/orders/${order.id}`, { method: "PATCH", json: { action: "cancel", reason: "Cancelled by customer" } });
      setData(r);
      toast("Order cancelled");
      setCancelOpen(false);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="container-page py-8 lg:py-10">
      <Link href="/account/orders" className="inline-flex items-center gap-1.5 text-sm font-medium text-subtle hover:text-ink">
        <ArrowLeft className="size-4" /> My orders
      </Link>

      {justPlaced && order.status === "placed" && (
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-success/20 bg-success-soft p-4">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-success" />
          <div>
            <p className="font-semibold text-success">Order placed successfully</p>
            <p className="text-sm text-ink">Merk Medical has been notified and will confirm rates & stock shortly. This page updates live.</p>
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="num text-2xl font-extrabold sm:text-3xl">{order.number}</h1>
            <StatusPill status={order.status} pulse={order.status === "placed"} />
          </div>
          <p className="num mt-1 text-sm text-subtle">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        {order.status === "placed" && (
          <button
            type="button"
            onClick={() => setCancelOpen(true)}
            className="flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-sm font-semibold text-danger hover:bg-danger-soft"
          >
            <XCircle className="size-4" /> Cancel order
          </button>
        )}
      </div>

      <section className="mt-6 rounded-xl border border-line bg-white p-5 shadow-card sm:p-6">
        <p className="mb-5 text-sm font-medium text-ink">{STATUS_META[order.status].customerText}</p>
        <OrderTimeline order={order} />
      </section>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="rounded-xl border border-line bg-white shadow-card">
          <header className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="text-base font-bold">Items</h2>
            <span className="num text-xs text-subtle">
              {totals.itemCount} products · {totals.totalQty} packs
            </span>
          </header>
          {changed.length > 0 && order.status !== "placed" && (
            <div className="flex gap-2 border-b border-line bg-warning-soft/60 px-5 py-2.5 text-xs text-warning">
              <PencilLine className="mt-px size-3.5 shrink-0" />
              Merk Medical updated {changed.length} item{changed.length > 1 ? "s" : ""} while confirming your order.
            </div>
          )}
          <ul className="divide-y divide-line">
            {totals.lines.map((l) => {
              const item = order.items.find((i) => i.medicineId === l.medicine.id)!;
              const rateChanged = item.rate !== item.originalRate;
              const qtyChanged = item.qty !== item.originalQty;
              return (
                <li key={l.medicine.id} className="flex gap-3 px-5 py-3.5">
                  <MedicinePack medicine={MEDICINE_MAP[l.medicine.id] ?? l.medicine} size="sm" className="size-12 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-heading text-sm font-bold text-navy">{l.medicine.name}</p>
                    <p className="truncate text-xs text-subtle">
                      {l.medicine.manufacturer} · {l.medicine.packing}
                    </p>
                    {order.status !== "placed" && (rateChanged || qtyChanged) && (
                      <p className="num mt-1 flex flex-wrap gap-1.5 text-[11px]">
                        {rateChanged && (
                          <span className="rounded bg-warning-soft px-1.5 py-px font-medium text-warning">
                            Rate {formatINR(item.originalRate)} → {formatINR(item.rate)}
                          </span>
                        )}
                        {qtyChanged && (
                          <span className="rounded bg-warning-soft px-1.5 py-px font-medium text-warning">
                            Qty {item.originalQty} → {item.qty}
                          </span>
                        )}
                      </p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="num text-sm font-bold text-navy">{formatINR(l.amount)}</p>
                    <p className="num text-[11px] text-subtle">
                      {l.qty} × {formatINR(l.rate)}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
          {order.note && (
            <div className="flex gap-2 border-t border-line px-5 py-3 text-sm text-ink">
              <MessageSquareText className="mt-0.5 size-4 shrink-0 text-subtle" /> {order.note}
            </div>
          )}
        </section>

        <aside className="space-y-4 lg:sticky lg:top-28">
          <section className="rounded-xl border border-line bg-white shadow-card">
            <div className="border-b border-line px-5 py-4">
              <h2 className="text-base font-bold">{priced ? "Bill amount" : "Estimated total"}</h2>
              {!priced && order.status !== "cancelled" && <p className="text-xs text-subtle">Final once Merk Medical issues the bill</p>}
            </div>
            <dl className="num space-y-2 px-5 py-4 text-sm">
              <Row k="Subtotal" v={formatINR(totals.subtotal)} />
              <Row k="Discount" v={`− ${formatINR(totals.totalDiscount)}`} />
              <Row k="GST" v={formatINR(totals.totalTax)} />
              <Row k="Round off" v={formatINR(totals.roundOff)} />
            </dl>
            <div className="mx-5 flex items-baseline justify-between border-t border-dashed border-line py-4">
              <span className="text-sm font-semibold">{priced ? "Net total" : "Estimated"}</span>
              <span className="num font-heading text-2xl font-extrabold text-navy">{formatINR(totals.payable)}</span>
            </div>
            {order.invoice && (
              <div className="mx-5 mb-5 flex items-center gap-2.5 rounded-lg bg-mint px-3 py-2.5 text-sm text-medteal-dark">
                <FileText className="size-4 shrink-0" />
                <span>
                  Bill <b className="num">{order.invoice.number}</b> · {formatDate(order.invoice.createdAt)}
                  <span className="block text-xs text-medteal-dark/80">Physical bill comes with your delivery</span>
                </span>
              </div>
            )}
          </section>
          <section className="rounded-xl border border-line bg-white p-5 shadow-card">
            <h2 className="mb-3 text-sm font-bold tracking-wide text-subtle uppercase">Deliver to</h2>
            <PartyCard c={order.customer} compact />
          </section>
        </aside>
      </div>

      <AlertDialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <AlertDialogContent className="bg-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading text-navy">Cancel {order.number}?</AlertDialogTitle>
            <AlertDialogDescription>Merk Medical hasn’t confirmed this order yet, so you can cancel it now.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="bg-white">
            <button type="button" onClick={() => setCancelOpen(false)} className="h-9 rounded-lg border border-line px-4 text-sm font-semibold text-ink hover:bg-canvas">
              Keep order
            </button>
            <button
              type="button"
              onClick={cancel}
              disabled={cancelling}
              className="flex h-9 items-center gap-2 rounded-lg bg-danger px-4 text-sm font-semibold text-white hover:bg-danger/90 disabled:opacity-60"
            >
              {cancelling && <Loader2 className="size-4 animate-spin" />} Cancel order
            </button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-subtle">{k}</dt>
      <dd className="font-medium text-ink">{v}</dd>
    </div>
  );
}

export function OrderTrackingSkeleton() {
  return (
    <div className="container-page py-10">
      <div className="h-4 w-24 animate-pulse rounded bg-muted" />
      <div className="mt-5 h-9 w-56 animate-pulse rounded bg-muted" />
      <div className="mt-6 h-32 animate-pulse rounded-xl bg-white" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="h-72 animate-pulse rounded-xl bg-white" />
        <div className="h-72 animate-pulse rounded-xl bg-white" />
      </div>
    </div>
  );
}
