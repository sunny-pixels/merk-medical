"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, ChevronRight, Download, Eye, Loader2, Pencil, Printer, ShieldAlert, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useStore } from "@/hooks/use-store";
import { customerStore, EMPTY_CUSTOMER, invoiceMetaStore } from "@/lib/stores";
import { validateCustomer } from "@/lib/validation";
import { generateInvoiceMeta, invoiceFileName } from "@/lib/invoice";
import { formatDate, formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { EmptyCart } from "@/components/cart/EmptyCart";
import { OrderItems } from "./OrderItems";
import { CustomerDetailsForm } from "./CustomerDetails";
import { InvoiceDocument, type PaperStyle } from "./InvoiceDocument";

const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

export function BillingView() {
  const { hydrated, lines, totals, clear } = useCart();
  const storedCustomer = useStore(customerStore);
  // Merge with defaults so details saved before new fields existed still work.
  const customer = useMemo(() => ({ ...EMPTY_CUSTOMER, ...storedCustomer }), [storedCustomer]);
  const [paper, setPaper] = useState<PaperStyle>("pink");
  const meta = useStore(invoiceMetaStore);
  const [showErrors, setShowErrors] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const errors = useMemo(() => validateCustomer(customer), [customer]);
  const customerReady = Object.keys(errors).length === 0;

  // Assign a demo invoice number the first time an order reaches billing.
  useEffect(() => {
    if (hydrated && lines.length > 0 && !meta) invoiceMetaStore.set(generateInvoiceMeta());
  }, [hydrated, lines.length, meta]);

  const ensureReady = () => {
    if (customerReady) return true;
    setShowErrors(true);
    scrollTo("customer-details");
    toast.error("Add party details to complete the bill", {
      description: Object.values(errors)[0],
    });
    return false;
  };

  const handlePrint = () => {
    if (!meta || !ensureReady()) return;
    const prev = document.title;
    document.title = invoiceFileName(meta).replace(/\.pdf$/, "");
    const restore = () => {
      document.title = prev;
      window.removeEventListener("afterprint", restore);
    };
    window.addEventListener("afterprint", restore);
    window.print();
  };

  const handleDownload = async () => {
    if (!meta || !ensureReady()) return;
    setDownloading(true);
    try {
      const { buildInvoicePdf } = await import("@/lib/pdf");
      buildInvoicePdf({ meta, customer, totals, paper }).save(invoiceFileName(meta));
      toast.success("Invoice PDF downloaded", { description: invoiceFileName(meta) });
    } catch (err) {
      console.error(err);
      toast.error("Could not generate the PDF. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  if (!hydrated) return <BillingSkeleton />;

  if (lines.length === 0) {
    return (
      <div className="container-page py-10">
        <PageHeader />
        <div className="mt-6 rounded-xl border border-line bg-white shadow-card">
          <EmptyCart />
        </div>
      </div>
    );
  }

  return (
    <>
      <div data-print="hide" className="container-page py-8 lg:py-10">
        <PageHeader invoiceNo={meta?.number} date={meta?.createdAt} />
        <Steps customerReady={customerReady} />

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-6">
            <OrderItems lines={totals.lines} />
            <CustomerDetailsForm value={customer} errors={errors} showErrors={showErrors} />
          </div>

          {/* Sticky summary */}
          <aside className="lg:sticky lg:top-28">
            <div className="rounded-xl border border-line bg-white shadow-card">
              <div className="border-b border-line px-5 py-4">
                <h2 className="text-base font-bold">Bill summary</h2>
                <p className="num text-xs text-subtle">
                  {totals.itemCount} products · {totals.totalQty} packs
                </p>
              </div>
              <dl className="num space-y-2 px-5 py-4 text-sm">
                <SummaryRow label="Subtotal (at rate)" value={formatINR(totals.subtotal)} />
                <SummaryRow label="Trade discount" value={`− ${formatINR(totals.totalDiscount)}`} accent />
                <SummaryRow label="Taxable amount" value={formatINR(totals.taxable)} />
                {totals.slabs.map((s) => (
                  <SummaryRow key={s.rate} label={`GST @ ${s.rate}%`} value={formatINR(s.totalTax)} muted />
                ))}
                <SummaryRow label="Total GST" value={formatINR(totals.totalTax)} />
                <SummaryRow label="Round off" value={`${totals.roundOff >= 0 ? "+" : "−"} ${formatINR(Math.abs(totals.roundOff))}`} muted />
              </dl>
              <div className="mx-5 flex items-baseline justify-between border-t border-dashed border-line py-4">
                <span className="text-sm font-semibold">Net payable</span>
                <span className="num font-heading text-[1.7rem] leading-none font-extrabold text-navy">{formatINR(totals.payable)}</span>
              </div>
              <div className="mx-5 mb-4 rounded-lg bg-mint px-3 py-2 text-xs text-medteal-dark">
                MRP value <span className="num font-semibold">{formatINR(totals.mrpValue)}</span> · margin headroom{" "}
                <span className="num font-semibold">{formatINR(totals.marginVsMrp)}</span>
              </div>
              <div className="space-y-2 border-t border-line p-5">
                <button
                  type="button"
                  onClick={() => scrollTo("invoice-preview")}
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-navy text-sm font-semibold text-white hover:bg-navy-700"
                >
                  <Eye className="size-4" /> Preview invoice
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <ActionButton onClick={handleDownload} disabled={downloading}>
                    {downloading ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />} PDF
                  </ActionButton>
                  <ActionButton onClick={handlePrint}>
                    <Printer className="size-4" /> Print
                  </ActionButton>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg text-xs font-semibold text-subtle hover:bg-danger-soft hover:text-danger"
                >
                  <Trash2 className="size-3.5" /> Clear order
                </button>
              </div>
            </div>
            <p className="mt-3 flex gap-2 px-1 text-[11px] leading-relaxed text-subtle">
              <ShieldAlert className="mt-0.5 size-3.5 shrink-0" />
              Tax slabs and rates are illustrative and configurable. This prototype does not issue verified tax invoices.
            </p>
          </aside>
        </div>
      </div>

      {/* Invoice preview */}
      <section id="invoice-preview" className="scroll-mt-24 border-t border-line bg-[#eef2f7] py-10 print:border-0 print:bg-white print:py-0">
        <div className="container-page print:max-w-none print:px-0">
          <div data-print="hide" className="mx-auto mb-5 flex max-w-[1123px] flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] whitespace-nowrap text-medteal-dark uppercase">Step 3 · Invoice preview</p>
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
              <ToolbarButton onClick={() => scrollTo("order-items")}>
                <Pencil className="size-4" /> Edit cart
              </ToolbarButton>
              <ToolbarButton onClick={handleDownload} disabled={downloading}>
                {downloading ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />} Download PDF
              </ToolbarButton>
              <ToolbarButton onClick={handlePrint} primary>
                <Printer className="size-4" /> Print invoice
              </ToolbarButton>
              <Link
                href="/medicines"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-brand hover:bg-white"
              >
                <ArrowLeft className="size-4" /> Continue shopping
              </Link>
            </div>
          </div>
          {meta && (
            <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 print:m-0 print:overflow-visible print:p-0">
              <div className="min-w-[720px] print:min-w-0">
                <InvoiceDocument meta={meta} customer={customer} totals={totals} paper={paper} />
              </div>
            </div>
          )}
        </div>
      </section>

      <AlertDialog open={confirmClear} onOpenChange={setConfirmClear}>
        <AlertDialogContent className="bg-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading text-navy">Clear this order?</AlertDialogTitle>
            <AlertDialogDescription>
              All {totals.itemCount} products will be removed and a new invoice number will be issued next time. Party details are kept.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="bg-white">
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="h-9 rounded-lg border border-line px-4 text-sm font-semibold text-ink hover:bg-canvas"
            >
              Keep order
            </button>
            <button
              type="button"
              onClick={() => {
                clear();
                setConfirmClear(false);
                toast("Order cleared");
              }}
              className="h-9 rounded-lg bg-danger px-4 text-sm font-semibold text-white hover:bg-danger/90"
            >
              Clear order
            </button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function PageHeader({ invoiceNo, date }: { invoiceNo?: string; date?: string }) {
  return (
    <div>
      <nav className="flex items-center gap-1 text-xs text-subtle" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-ink">Home</Link>
        <ChevronRight className="size-3" />
        <Link href="/medicines" className="hover:text-ink">Medicines</Link>
        <ChevronRight className="size-3" />
        <span className="font-medium text-ink">Cart & billing</span>
      </nav>
      <div className="mt-2 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="text-2xl font-extrabold sm:text-3xl">Cart & billing</h1>
        {invoiceNo && date && (
          <p className="num text-sm text-subtle">
            Invoice <span className="font-semibold text-ink">{invoiceNo}</span> · {formatDate(date)}
          </p>
        )}
      </div>
    </div>
  );
}

function Steps({ customerReady }: { customerReady: boolean }) {
  const steps = [
    { label: "Review order", target: "order-items", done: true },
    { label: "Party details", target: "customer-details", done: customerReady },
    { label: "Invoice", target: "invoice-preview", done: false },
  ];
  return (
    <ol className="mt-5 flex flex-wrap items-center gap-2 text-sm">
      {steps.map((s, i) => (
        <li key={s.label} className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollTo(s.target)}
            className={cn(
              "flex items-center gap-2 rounded-lg border px-3 py-1.5 font-medium transition-colors",
              s.done ? "border-medteal/30 bg-mint text-medteal-dark" : "border-line bg-white text-ink hover:bg-canvas",
            )}
          >
            <span
              className={cn(
                "num flex size-5 items-center justify-center rounded-full text-[11px] font-bold",
                s.done ? "bg-medteal text-white" : "bg-secondary text-navy",
              )}
            >
              {i + 1}
            </span>
            {s.label}
          </button>
          {i < steps.length - 1 && <span className="hidden h-px w-6 bg-line sm:block" />}
        </li>
      ))}
    </ol>
  );
}

function SummaryRow({ label, value, accent, muted }: { label: string; value: string; accent?: boolean; muted?: boolean }) {
  return (
    <div className={cn("flex justify-between", muted && "text-xs")}>
      <dt className={muted ? "pl-3 text-subtle" : "text-subtle"}>{label}</dt>
      <dd className={cn("font-medium", accent ? "text-medteal-dark" : muted ? "text-subtle" : "text-ink")}>{value}</dd>
    </div>
  );
}

function ActionButton({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className="flex h-10 items-center justify-center gap-2 rounded-lg border border-line bg-white text-sm font-semibold text-navy hover:bg-canvas disabled:opacity-60"
    >
      {children}
    </button>
  );
}

function ToolbarButton({ children, primary, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { primary?: boolean }) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold shadow-card transition-colors disabled:opacity-60",
        primary ? "bg-navy text-white hover:bg-navy-700" : "border border-line bg-white text-navy hover:bg-canvas",
      )}
    >
      {children}
    </button>
  );
}

function BillingSkeleton() {
  return (
    <div className="container-page py-10">
      <div className="h-3 w-40 animate-pulse rounded bg-muted" />
      <div className="mt-3 h-8 w-60 animate-pulse rounded bg-muted" />
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <div className="h-72 animate-pulse rounded-xl bg-white" />
          <div className="h-64 animate-pulse rounded-xl bg-white" />
        </div>
        <div className="h-96 animate-pulse rounded-xl bg-white" />
      </div>
    </div>
  );
}
