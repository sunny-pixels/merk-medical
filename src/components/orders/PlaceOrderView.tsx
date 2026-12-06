"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ChevronRight, Info, Loader2, LogIn, MessageSquareText, Pencil, SendHorizonal, ShieldCheck, Store, Trash2 } from "lucide-react";
import type { CustomerDetails } from "@/types/invoice";
import type { Order, PublicUser } from "@/types/order";
import { useCart } from "@/context/CartContext";
import { useSession } from "@/context/SessionContext";
import { api } from "@/lib/api";
import { formatINR } from "@/lib/format";
import { validateCustomer } from "@/lib/validation";
import { EMPTY_CUSTOMER } from "@/lib/stores";
import { cn } from "@/lib/utils";
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { EmptyCart } from "@/components/cart/EmptyCart";
import { OrderItems } from "@/components/billing/OrderItems";
import { CustomerDetailsForm } from "@/components/billing/CustomerDetails";
import { PartyCard } from "./PartyCard";

export function PlaceOrderView() {
  const router = useRouter();
  const { hydrated, lines, totals, clear } = useCart();
  const { user, ready, setUser } = useSession();
  const [note, setNote] = useState("");
  const [placing, setPlacing] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const isCustomer = user?.role === "customer";
  const canOrder = isCustomer && !!user.profile;

  const placeOrder = async () => {
    if (!canOrder) return;
    setPlacing(true);
    try {
      const { order } = await api<{ order: Order }>("/api/orders", {
        method: "POST",
        json: { items: lines.map((l) => ({ id: l.medicine.id, qty: l.qty })), note },
      });
      clear();
      toast.success(`Order ${order.number} placed`, { description: "Merk Medical has received your order." });
      router.push(`/account/orders/${order.id}?placed=1`);
    } catch (err) {
      toast.error((err as Error).message);
      setPlacing(false);
    }
  };

  if (!hydrated) return <Skeleton />;

  if (lines.length === 0) {
    return (
      <div className="container-page py-10">
        <Header />
        <div className="mt-6 rounded-xl border border-line bg-white shadow-card">
          <EmptyCart />
          {isCustomer && (
            <p className="-mt-12 pb-10 text-center text-sm text-subtle">
              Looking for an earlier order?{" "}
              <Link href="/account/orders" className="font-semibold text-brand hover:underline">
                View my orders
              </Link>
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-8 lg:py-10">
      <Header />

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <OrderItems lines={totals.lines} />

          {/* Deliver / bill to */}
          <section className="rounded-xl border border-line bg-white shadow-card">
            <header className="flex items-center gap-3 border-b border-line px-5 py-4">
              <span className="flex size-9 items-center justify-center rounded-lg bg-brand-soft text-brand">
                <Store className="size-4.5" />
              </span>
              <div>
                <h2 className="text-base font-bold">Deliver & bill to</h2>
                <p className="text-xs text-subtle">Your shop details from your account</p>
              </div>
            </header>
            <div className="p-5">
              {!ready ? (
                <div className="h-24 animate-pulse rounded-lg bg-muted" />
              ) : isCustomer && user.profile ? (
                <ProfileEditor user={user} onSaved={setUser} />
              ) : isCustomer ? (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-warning-soft p-4">
                  <div>
                    <p className="font-semibold text-navy">Add your shop details</p>
                    <p className="text-sm text-subtle">Needed once — they’re printed on your bills.</p>
                  </div>
                  <Link
                    href="/onboarding?next=/cart"
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-navy px-4 text-sm font-semibold text-white hover:bg-navy-700"
                  >
                    <Store className="size-4" /> Add shop details
                  </Link>
                </div>
              ) : user?.role === "admin" ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-canvas p-4 text-sm">
                  <p className="text-ink">
                    You’re signed in as <b>admin</b>. Orders are placed from a retailer account.
                  </p>
                  <Link href="/admin" className="rounded-lg bg-navy px-3 py-2 text-xs font-semibold text-white hover:bg-navy-700">
                    Go to admin panel
                  </Link>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-canvas p-4">
                  <div>
                    <p className="font-semibold text-navy">Sign in to place your order</p>
                    <p className="text-sm text-subtle">Your cart stays saved while you sign in.</p>
                  </div>
                  <Link
                    href="/login?next=/cart"
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-navy px-4 text-sm font-semibold text-white hover:bg-navy-700"
                  >
                    <LogIn className="size-4" /> Sign in
                  </Link>
                </div>
              )}
            </div>
          </section>

          <section className="rounded-xl border border-line bg-white p-5 shadow-card">
            <label htmlFor="order-note" className="flex items-center gap-2 text-sm font-semibold text-navy">
              <MessageSquareText className="size-4 text-subtle" /> Note for Merk Medical <span className="font-normal text-subtle">(optional)</span>
            </label>
            <textarea
              id="order-note"
              rows={2}
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Deliver before 5 PM · Need short-expiry stock replaced"
              className="mt-2.5 w-full resize-none rounded-lg border border-input px-3 py-2.5 text-sm outline-none focus:border-medteal focus:ring-4 focus:ring-medteal/12"
            />
          </section>
        </div>

        {/* Summary */}
        <aside className="lg:sticky lg:top-28">
          <div className="rounded-xl border border-line bg-white shadow-card">
            <div className="border-b border-line px-5 py-4">
              <h2 className="text-base font-bold">Order summary</h2>
              <p className="num text-xs text-subtle">
                {totals.itemCount} products · {totals.totalQty} packs
              </p>
            </div>
            <dl className="num space-y-2 px-5 py-4 text-sm">
              <Row label="Subtotal (at rate)" value={formatINR(totals.subtotal)} />
              <Row label="Trade discount" value={`− ${formatINR(totals.totalDiscount)}`} accent />
              <Row label="GST" value={formatINR(totals.totalTax)} />
              <Row label="Round off" value={`${totals.roundOff >= 0 ? "+" : "−"} ${formatINR(Math.abs(totals.roundOff))}`} />
            </dl>
            <div className="mx-5 flex items-baseline justify-between border-t border-dashed border-line py-4">
              <span className="text-sm font-semibold">
                Estimated total
              </span>
              <span className="num font-heading text-[1.7rem] leading-none font-extrabold text-navy">{formatINR(totals.payable)}</span>
            </div>
            <div className="mx-5 mb-4 flex gap-2 rounded-lg bg-brand-soft px-3 py-2.5 text-xs leading-relaxed text-brand">
              <Info className="mt-0.5 size-3.5 shrink-0" />
              Merk Medical confirms final rates, batches & stock, then issues the bill.
            </div>
            <div className="space-y-2 border-t border-line p-5">
              <button
                type="button"
                onClick={placeOrder}
                disabled={!canOrder || placing}
                className={cn(
                  "flex h-12 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors",
                  canOrder ? "bg-navy text-white hover:bg-navy-700" : "cursor-not-allowed bg-muted text-subtle",
                )}
              >
                {placing ? <Loader2 className="size-4 animate-spin" /> : <SendHorizonal className="size-4" />}
                {canOrder ? "Place order" : isCustomer ? "Add shop details to order" : "Sign in to place order"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg text-xs font-semibold text-subtle hover:bg-danger-soft hover:text-danger"
              >
                <Trash2 className="size-3.5" /> Clear cart
              </button>
            </div>
          </div>
          <p className="mt-3 flex gap-2 px-1 text-[11px] leading-relaxed text-subtle">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
            Prices shown are illustrative demo rates.
          </p>
        </aside>
      </div>

      <AlertDialog open={confirmClear} onOpenChange={setConfirmClear}>
        <AlertDialogContent className="bg-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading text-navy">Clear your cart?</AlertDialogTitle>
            <AlertDialogDescription>All {totals.itemCount} products will be removed from this cart.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="bg-white">
            <button type="button" onClick={() => setConfirmClear(false)} className="h-9 rounded-lg border border-line px-4 text-sm font-semibold text-ink hover:bg-canvas">
              Keep items
            </button>
            <button
              type="button"
              onClick={() => {
                clear();
                setConfirmClear(false);
              }}
              className="h-9 rounded-lg bg-danger px-4 text-sm font-semibold text-white hover:bg-danger/90"
            >
              Clear cart
            </button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function ProfileEditor({ user, onSaved }: { user: PublicUser; onSaved: (u: PublicUser) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<CustomerDetails>({ ...EMPTY_CUSTOMER, ...user.profile });
  const [showErrors, setShowErrors] = useState(false);
  const [saving, setSaving] = useState(false);
  const errors = useMemo(() => validateCustomer(draft), [draft]);

  if (!editing) {
    return (
      <div className="flex items-start justify-between gap-4">
        <PartyCard c={{ ...EMPTY_CUSTOMER, ...user.profile }} />
        <button
          type="button"
          onClick={() => {
            setDraft({ ...EMPTY_CUSTOMER, ...user.profile });
            setEditing(true);
          }}
          className="flex shrink-0 items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-navy hover:bg-canvas"
        >
          <Pencil className="size-3.5" /> Edit
        </button>
      </div>
    );
  }

  const save = async () => {
    if (Object.keys(errors).length) {
      setShowErrors(true);
      return;
    }
    setSaving(true);
    try {
      const r = await api<{ user: PublicUser }>("/api/profile", { method: "PATCH", json: draft });
      onSaved(r.user);
      toast.success("Shop details updated");
      setEditing(false);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <CustomerDetailsForm bare value={draft} onChange={setDraft} errors={errors} showErrors={showErrors} hideFields={["previousBalance"]} />
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" onClick={() => setEditing(false)} className="h-9 rounded-lg border border-line px-4 text-sm font-semibold text-ink hover:bg-canvas">
          Cancel
        </button>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="flex h-9 items-center gap-2 rounded-lg bg-navy px-4 text-sm font-semibold text-white hover:bg-navy-700 disabled:opacity-60"
        >
          {saving && <Loader2 className="size-4 animate-spin" />} Save details
        </button>
      </div>
    </div>
  );
}

function Header() {
  return (
    <div>
      <nav className="flex items-center gap-1 text-xs text-subtle" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-ink">Home</Link>
        <ChevronRight className="size-3" />
        <Link href="/medicines" className="hover:text-ink">Medicines</Link>
        <ChevronRight className="size-3" />
        <span className="font-medium text-ink">Cart</span>
      </nav>
      <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">Review & place order</h1>
    </div>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex justify-between">
      <dt className="text-subtle">{label}</dt>
      <dd className={cn("font-medium", accent ? "text-medteal-dark" : "text-ink")}>{value}</dd>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="container-page py-10">
      <div className="h-3 w-40 animate-pulse rounded bg-muted" />
      <div className="mt-3 h-8 w-60 animate-pulse rounded bg-muted" />
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="h-80 animate-pulse rounded-xl bg-white" />
        <div className="h-96 animate-pulse rounded-xl bg-white" />
      </div>
    </div>
  );
}
