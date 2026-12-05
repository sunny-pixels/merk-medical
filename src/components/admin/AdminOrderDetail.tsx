"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCheck,
  ClipboardCheck,
  Download,
  FileText,
  Loader2,
  MessageSquareText,
  PackageCheck,
  Pencil,
  Printer,
  RotateCcw,
  Save,
  Truck,
  XCircle,
} from "lucide-react";
import type { CustomerDetails } from "@/types/invoice";
import type { Order, OrderAction, OrderItem } from "@/types/order";
import { api } from "@/lib/api";
import { orderTotals, STATUS_META } from "@/lib/orders";
import { formatDateTime, formatINR } from "@/lib/format";
import { invoiceFileName } from "@/lib/invoice";
import { validateCustomer } from "@/lib/validation";
import { EMPTY_CUSTOMER } from "@/lib/stores";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CustomerDetailsForm } from "@/components/billing/CustomerDetails";
import { InvoiceDocument, type PaperStyle } from "@/components/billing/InvoiceDocument";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { PartyCard } from "@/components/orders/PartyCard";
import { StatusPill } from "@/components/orders/StatusPill";
import { useAdminData } from "./AdminData";
import { EditableItems, ReadOnlyItems } from "./EditableItems";

interface Draft {
  items: OrderItem[];
  customer: CustomerDetails;
}

export function AdminOrderDetail() {
  const { id } = useParams<{ id: string }>();
  const { orders, loading, markSeen, upsert } = useAdminData();
  const order = orders.find((o) => o.id === id);

  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState<OrderAction | "pdf" | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [partyOpen, setPartyOpen] = useState(false);
  const [paper, setPaper] = useState<PaperStyle>("pink");

  useEffect(() => {
    if (order) markSeen(order.id);
  }, [order, markSeen]);

  const items = useMemo(() => draft?.items ?? order?.items ?? [], [draft, order]);
  const customer = draft?.customer ?? order?.customer ?? EMPTY_CUSTOMER;
  const totals = useMemo(() => orderTotals({ items }), [items]);

  if (!order) {
    if (loading) return <AdminOrderSkeleton />;
    return (
      <div className="p-8 text-center">
        <h1 className="text-2xl font-extrabold">Order not found</h1>
        <Link href="/admin/orders" className="mt-4 inline-block font-semibold text-brand hover:underline">
          Back to orders
        </Link>
      </div>
    );
  }

  const editable = order.status === "placed";
  const dirty = draft !== null;
  const edit = (patch: Partial<Draft>) => setDraft({ items, customer, ...patch });

  const run = async (action: OrderAction, extra?: Record<string, unknown>, success?: string) => {
    setBusy(action);
    try {
      const r = await api<{ order: Order }>(`/api/orders/${order.id}`, { method: "PATCH", json: { action, ...extra } });
      upsert(r.order);
      if (action === "update" || action === "cancel") setDraft(null);
      if (success) toast.success(success);
      return r.order;
    } catch (err) {
      toast.error((err as Error).message);
      return null;
    } finally {
      setBusy(null);
    }
  };

  const save = () => run("update", { items, customer }, "Changes saved");
  const confirm = async () => {
    if (dirty && !(await run("update", { items, customer }))) return;
    const o = await run("confirm", undefined, `${order.number} confirmed — customer notified`);
    if (o) setDraft(null);
  };

  const downloadPdf = async () => {
    if (!order.invoice) return;
    setBusy("pdf");
    try {
      const { buildInvoicePdf } = await import("@/lib/pdf");
      buildInvoicePdf({ meta: order.invoice, customer: order.customer, totals, paper }).save(invoiceFileName(order.invoice));
      toast.success("Bill PDF downloaded");
    } catch (err) {
      console.error(err);
      toast.error("Could not generate the PDF");
    } finally {
      setBusy(null);
    }
  };

  const print = () => {
    if (!order.invoice) return;
    const prev = document.title;
    document.title = invoiceFileName(order.invoice).replace(/\.pdf$/, "");
    const restore = () => {
      document.title = prev;
      window.removeEventListener("afterprint", restore);
    };
    window.addEventListener("afterprint", restore);
    window.print();
  };

  return (
    <>
      <div data-print="hide" className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
        <Link href="/admin/orders" className="inline-flex items-center gap-1.5 text-sm font-medium text-subtle hover:text-ink">
          <ArrowLeft className="size-4" /> Orders
        </Link>

        {/* Header + primary actions */}
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="num text-2xl font-extrabold sm:text-3xl">{order.number}</h1>
              <StatusPill status={order.status} pulse={order.status === "placed"} />
              {order.invoice && (
                <span className="num rounded-md bg-canvas px-2 py-0.5 text-xs font-semibold text-navy ring-1 ring-line">Bill {order.invoice.number}</span>
              )}
            </div>
            <p className="mt-1 text-sm text-subtle">
              <span className="font-medium text-ink">{order.customer.shopName}</span> · placed {formatDateTime(order.createdAt)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {["placed", "confirmed"].includes(order.status) && (
              <ActionBtn onClick={() => setCancelOpen(true)} tone="danger" disabled={!!busy}>
                <XCircle className="size-4" /> Cancel
              </ActionBtn>
            )}
            {editable && dirty && (
              <>
                <ActionBtn onClick={() => setDraft(null)} disabled={!!busy}>
                  <RotateCcw className="size-4" /> Discard
                </ActionBtn>
                <ActionBtn onClick={save} disabled={!!busy}>
                  {busy === "update" ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Save changes
                </ActionBtn>
              </>
            )}
            {editable && (
              <ActionBtn onClick={confirm} primary disabled={!!busy}>
                {busy === "confirm" ? <Loader2 className="size-4 animate-spin" /> : <ClipboardCheck className="size-4" />}
                {dirty ? "Save & confirm order" : "Confirm order"}
              </ActionBtn>
            )}
            {order.status === "confirmed" && (
              <ActionBtn onClick={() => run("bill", undefined, "Bill generated")} primary disabled={!!busy}>
                {busy === "bill" ? <Loader2 className="size-4 animate-spin" /> : <FileText className="size-4" />} Generate bill
              </ActionBtn>
            )}
            {order.status === "billed" && (
              <ActionBtn onClick={() => run("dispatch", undefined, "Marked as dispatched")} primary disabled={!!busy}>
                {busy === "dispatch" ? <Loader2 className="size-4 animate-spin" /> : <Truck className="size-4" />} Mark dispatched
              </ActionBtn>
            )}
            {order.status === "dispatched" && (
              <ActionBtn onClick={() => run("deliver", undefined, "Marked as delivered")} primary disabled={!!busy}>
                {busy === "deliver" ? <Loader2 className="size-4 animate-spin" /> : <PackageCheck className="size-4" />} Mark delivered
              </ActionBtn>
            )}
          </div>
        </div>

        <section className="mt-6 rounded-xl border border-line bg-white p-5 shadow-card sm:p-6">
          <OrderTimeline order={order} />
        </section>

        {order.status === "confirmed" && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#c9ccf2] bg-[#f3f4fd] p-5">
            <div>
              <p className="font-semibold text-[#3c43a8]">Order confirmed — ready to bill</p>
              <p className="text-sm text-ink">Generating the bill assigns the next bill number and locks the order.</p>
            </div>
            <ActionBtn onClick={() => run("bill", undefined, "Bill generated")} primary disabled={!!busy}>
              <FileText className="size-4" /> Generate bill
            </ActionBtn>
          </div>
        )}

        <div className="mt-6 grid items-start gap-6 min-[1700px]:grid-cols-[minmax(0,1fr)_320px]">
          <section className="min-w-0 rounded-xl border border-line bg-white shadow-card">
            <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-4">
              <div>
                <h2 className="text-base font-bold">Order lines</h2>
                <p className="text-xs text-subtle">
                  {editable ? "Edit rates, discounts, batches or quantities before confirming. Changed cells are highlighted." : "Locked after confirmation."}
                </p>
              </div>
              {dirty && <span className="rounded-md bg-warning-soft px-2 py-1 text-xs font-semibold text-warning">Unsaved changes</span>}
            </header>
            {editable ? (
              <EditableItems items={items} saved={order.items} onChange={(next) => edit({ items: next })} />
            ) : (
              <ReadOnlyItems items={order.items} />
            )}
            {order.note && (
              <div className="flex gap-2 border-t border-line bg-canvas px-5 py-3 text-sm text-ink">
                <MessageSquareText className="mt-0.5 size-4 shrink-0 text-subtle" />
                <span>
                  <b className="font-semibold">Customer note:</b> {order.note}
                </span>
              </div>
            )}
          </section>

          <aside className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3 min-[1700px]:sticky min-[1700px]:top-6 min-[1700px]:block min-[1700px]:space-y-4">
            <section className="rounded-xl border border-line bg-white shadow-card">
              <div className="border-b border-line px-5 py-4">
                <h2 className="text-base font-bold">Totals</h2>
                <p className="num text-xs text-subtle">
                  {totals.itemCount} products · {totals.totalQty} packs
                </p>
              </div>
              <dl className="num space-y-2 px-5 py-4 text-sm">
                <TRow k="Total (qty × rate)" v={formatINR(totals.subtotal)} />
                <TRow k="Discount" v={`− ${formatINR(totals.totalDiscount)}`} />
                <TRow k="Taxable" v={formatINR(totals.taxable)} />
                {totals.slabs.map((s) => (
                  <TRow key={s.rate} k={`GST @ ${s.rate}%`} v={formatINR(s.totalTax)} muted />
                ))}
                <TRow k="Round off" v={formatINR(totals.roundOff)} />
              </dl>
              <div className="mx-5 flex items-baseline justify-between border-t border-dashed border-line py-4">
                <span className="text-sm font-semibold">Net total</span>
                <span className="num font-heading text-2xl font-extrabold text-navy">{formatINR(totals.payable)}</span>
              </div>
            </section>

            <section className="rounded-xl border border-line bg-white p-5 shadow-card">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-bold tracking-wide text-subtle uppercase">Party (bill to)</h2>
                {editable && (
                  <button type="button" onClick={() => setPartyOpen(true)} className="flex items-center gap-1 text-xs font-semibold text-brand hover:underline">
                    <Pencil className="size-3.5" /> Edit
                  </button>
                )}
              </div>
              <PartyCard c={customer} />
              {customer.previousBalance && (
                <p className="num mt-3 rounded-md bg-canvas px-2.5 py-1.5 text-xs text-ink">Previous balance: {formatINR(Number(customer.previousBalance) || 0)}</p>
              )}
            </section>

            <section className="rounded-xl border border-line bg-white p-5 shadow-card">
              <h2 className="mb-3 text-sm font-bold tracking-wide text-subtle uppercase">Activity</h2>
              <ol className="space-y-3">
                {[...order.history].reverse().map((h, i) => (
                  <li key={i} className="flex gap-3 text-sm">
                    <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", h.status === "updated" ? "bg-subtle" : STATUS_META[h.status].dot)} />
                    <div>
                      <p className="text-ink">
                        {h.status === "updated" ? "Edited" : STATUS_META[h.status].label}
                        <span className="text-subtle"> · {h.by === "customer" ? "customer" : "Merk Medical"}</span>
                      </p>
                      {h.note && <p className="text-xs text-subtle">{h.note}</p>}
                      <p className="num text-[11px] text-subtle">{formatDateTime(h.at)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </aside>
        </div>
      </div>

      {/* Bill */}
      {order.invoice && (
        <section id="bill" className="border-t border-line bg-[#eef2f7] py-8 print:border-0 print:bg-white print:py-0">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 print:max-w-none print:px-0">
            <div data-print="hide" className="mx-auto mb-5 flex max-w-[1123px] flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-medteal-dark uppercase">Bill {order.invoice.number}</p>
                <h2 className="mt-1 text-xl font-extrabold">Merk Medical Agency bill</h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex h-9 items-center rounded-lg border border-line bg-white p-0.5 shadow-card" role="group" aria-label="Paper">
                  {(["pink", "plain"] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPaper(p)}
                      aria-pressed={paper === p}
                      className={cn(
                        "flex h-full items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold transition-colors",
                        paper === p ? "bg-navy text-white" : "text-subtle hover:text-ink",
                      )}
                    >
                      <span className={cn("size-3 rounded-full ring-1 ring-black/15", p === "pink" ? "bg-[#F7B3AE]" : "bg-white")} />
                      {p === "pink" ? "Pink paper" : "Plain paper"}
                    </button>
                  ))}
                </div>
                <ActionBtn onClick={downloadPdf} disabled={busy === "pdf"}>
                  {busy === "pdf" ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />} Download PDF
                </ActionBtn>
                <ActionBtn onClick={print} primary>
                  <Printer className="size-4" /> Print bill
                </ActionBtn>
              </div>
            </div>
            <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 print:m-0 print:overflow-visible print:p-0">
              <div className="min-w-[720px] print:min-w-0">
                <InvoiceDocument meta={order.invoice} customer={order.customer} totals={totals} paper={paper} />
              </div>
            </div>
          </div>
        </section>
      )}

      <CancelDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        busy={busy === "cancel"}
        onConfirm={async (reason) => {
          if (await run("cancel", { reason }, `${order.number} cancelled`)) setCancelOpen(false);
        }}
      />
      <PartyDialog
        open={partyOpen}
        onOpenChange={setPartyOpen}
        value={customer}
        onApply={(c) => {
          edit({ customer: c });
          setPartyOpen(false);
        }}
      />
    </>
  );
}

function ActionBtn({
  children,
  primary,
  tone,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { primary?: boolean; tone?: "danger" }) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-semibold shadow-card transition-colors disabled:opacity-60",
        primary
          ? "bg-navy text-white hover:bg-navy-700"
          : tone === "danger"
            ? "border border-line bg-white text-danger hover:bg-danger-soft"
            : "border border-line bg-white text-navy hover:bg-canvas",
      )}
    >
      {children}
    </button>
  );
}

function TRow({ k, v, muted }: { k: string; v: string; muted?: boolean }) {
  return (
    <div className={cn("flex justify-between", muted && "text-xs")}>
      <dt className={cn("text-subtle", muted && "pl-3")}>{k}</dt>
      <dd className={cn("font-medium", muted ? "text-subtle" : "text-ink")}>{v}</dd>
    </div>
  );
}

const REASONS = ["Out of stock", "Customer requested", "Duplicate order", "Credit limit exceeded"];

function CancelDialog({
  open,
  onOpenChange,
  onConfirm,
  busy,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onConfirm: (reason: string) => void;
  busy: boolean;
}) {
  const [reason, setReason] = useState(REASONS[0]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-lg font-bold text-navy">Cancel this order?</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-subtle">The customer will see the order as cancelled with this reason.</p>
        <div className="flex flex-wrap gap-1.5">
          {REASONS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setReason(r)}
              className={cn(
                "rounded-md border px-2.5 py-1.5 text-xs font-medium",
                reason === r ? "border-danger/40 bg-danger-soft text-danger" : "border-line text-ink hover:bg-canvas",
              )}
            >
              {r}
            </button>
          ))}
        </div>
        <input
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={200}
          aria-label="Cancellation reason"
          className="h-10 rounded-lg border border-input px-3 text-sm outline-none focus:border-medteal focus:ring-4 focus:ring-medteal/12"
        />
        <DialogFooter className="bg-white">
          <button type="button" onClick={() => onOpenChange(false)} className="h-9 rounded-lg border border-line px-4 text-sm font-semibold text-ink hover:bg-canvas">
            Keep order
          </button>
          <button
            type="button"
            disabled={busy || !reason.trim()}
            onClick={() => onConfirm(reason.trim())}
            className="flex h-9 items-center gap-2 rounded-lg bg-danger px-4 text-sm font-semibold text-white hover:bg-danger/90 disabled:opacity-60"
          >
            {busy && <Loader2 className="size-4 animate-spin" />} Cancel order
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function PartyDialog({
  open,
  onOpenChange,
  value,
  onApply,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  value: CustomerDetails;
  onApply: (c: CustomerDetails) => void;
}) {
  const [draft, setDraft] = useState(value);
  const [showErrors, setShowErrors] = useState(false);
  const errors = useMemo(() => validateCustomer(draft), [draft]);
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (o) {
          setDraft(value);
          setShowErrors(false);
        }
        onOpenChange(o);
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto bg-white sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-heading text-lg font-bold text-navy">Party details for this bill</DialogTitle>
        </DialogHeader>
        <CustomerDetailsForm bare value={draft} onChange={setDraft} errors={errors} showErrors={showErrors} />
        <DialogFooter className="bg-white">
          <button type="button" onClick={() => onOpenChange(false)} className="h-9 rounded-lg border border-line px-4 text-sm font-semibold text-ink hover:bg-canvas">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => (Object.keys(errors).length ? setShowErrors(true) : onApply(draft))}
            className="flex h-9 items-center gap-2 rounded-lg bg-navy px-4 text-sm font-semibold text-white hover:bg-navy-700"
          >
            <CheckCheck className="size-4" /> Apply
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function AdminOrderSkeleton() {
  return (
    <div className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
      <div className="h-4 w-20 animate-pulse rounded bg-muted" />
      <div className="mt-4 h-9 w-64 animate-pulse rounded bg-muted" />
      <div className="mt-6 h-28 animate-pulse rounded-xl bg-white" />
      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="h-80 animate-pulse rounded-xl bg-white" />
        <div className="h-80 animate-pulse rounded-xl bg-white" />
      </div>
    </div>
  );
}
