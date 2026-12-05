"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import type { CartLine } from "@/types/cart";
import type { InvoiceTotals } from "@/types/invoice";
import { MEDICINE_MAP } from "@/data/medicines";
import { cartStore, invoiceMetaStore } from "@/lib/stores";
import { BILLING_CONFIG, calculateInvoice, clampQty } from "@/lib/calculations";
import { useHydrated, useStore } from "@/hooks/use-store";

interface CartContextValue {
  hydrated: boolean;
  lines: CartLine[];
  totals: InvoiceTotals;
  /** Number of distinct products */
  count: number;
  getQty: (id: string) => number;
  add: (id: string, qty?: number, opts?: { silent?: boolean }) => void;
  setQty: (id: string, qty: number) => void;
  increment: (id: string) => void;
  decrement: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const stored = useStore(cartStore);
  const hydrated = useHydrated();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const lines = useMemo<CartLine[]>(
    () =>
      stored.flatMap((i) => {
        const medicine = MEDICINE_MAP[i.id];
        return medicine ? [{ medicine, qty: clampQty(i.qty) }] : [];
      }),
    [stored],
  );
  const totals = useMemo(() => calculateInvoice(lines), [lines]);

  const getQty = useCallback((id: string) => stored.find((i) => i.id === id)?.qty ?? 0, [stored]);

  const add = useCallback<CartContextValue["add"]>((id, qty = 1, opts) => {
    const medicine = MEDICINE_MAP[id];
    if (!medicine) return;
    if (medicine.stock === "out_of_stock") {
      toast.error(`${medicine.name} is currently out of stock`);
      return;
    }
    const existing = cartStore.get().find((i) => i.id === id);
    cartStore.set((prev) =>
      existing
        ? prev.map((i) => (i.id === id ? { ...i, qty: clampQty(i.qty + qty) } : i))
        : [...prev, { id, qty: clampQty(qty) }],
    );
    if (!opts?.silent) {
      toast.success(existing ? `Updated ${medicine.name}` : `Added ${medicine.name}`, {
        description: existing ? `Quantity now ${clampQty(existing.qty + qty)}` : medicine.packing,
        action: { label: "View cart", onClick: () => setDrawerOpen(true) },
      });
    }
  }, []);

  const setQty = useCallback((id: string, qty: number) => {
    cartStore.set((prev) => prev.map((i) => (i.id === id ? { ...i, qty: clampQty(qty) } : i)));
  }, []);

  const increment = useCallback(
    (id: string) => {
      const current = cartStore.get().find((i) => i.id === id);
      if (current && current.qty >= BILLING_CONFIG.maxQty) return;
      if (current) setQty(id, current.qty + 1);
      else add(id, 1, { silent: true });
    },
    [add, setQty],
  );

  const decrement = useCallback(
    (id: string) => {
      const current = cartStore.get().find((i) => i.id === id);
      if (current) setQty(id, current.qty - 1);
    },
    [setQty],
  );

  const remove = useCallback((id: string) => {
    const before = cartStore.get();
    const item = before.find((i) => i.id === id);
    if (!item) return;
    cartStore.set((prev) => prev.filter((i) => i.id !== id));
    toast(`Removed ${MEDICINE_MAP[id]?.name ?? "item"}`, {
      action: { label: "Undo", onClick: () => cartStore.set(before) },
    });
  }, []);

  const clear = useCallback(() => {
    cartStore.reset();
    invoiceMetaStore.reset();
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      hydrated,
      lines: hydrated ? lines : [],
      totals,
      count: hydrated ? lines.length : 0,
      getQty: (id) => (hydrated ? getQty(id) : 0),
      add,
      setQty,
      increment,
      decrement,
      remove,
      clear,
      drawerOpen,
      setDrawerOpen,
    }),
    [hydrated, lines, totals, getQty, add, setQty, increment, decrement, remove, clear, drawerOpen],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within <CartProvider>");
  return ctx;
}
