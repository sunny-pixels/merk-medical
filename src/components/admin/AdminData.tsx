"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import type { Order } from "@/types/order";
import { usePoll } from "@/hooks/use-poll";
import { orderTotals } from "@/lib/orders";
import { formatINR } from "@/lib/format";

interface AdminData {
  orders: Order[];
  loading: boolean;
  lastUpdated: number | null;
  refresh: () => Promise<void>;
  /** Orders that arrived while the admin had the panel open (and haven't been opened yet) */
  newIds: Set<string>;
  markSeen: (id: string) => void;
  upsert: (o: Order) => void;
}

const Ctx = createContext<AdminData | null>(null);

/** Polls all orders for the admin panel and announces new ones as they arrive. */
export function AdminDataProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data, loading, refresh, setData } = usePoll<{ orders: Order[]; version: number }>("/api/orders", 2500);
  const known = useRef<Set<string> | null>(null);
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);

  useEffect(() => {
    if (!data) return;
    const ids = new Set(data.orders.map((o) => o.id));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- timestamp of the latest poll result
    setLastUpdated(Date.now());
    if (known.current) {
      const fresh = data.orders.filter((o) => !known.current!.has(o.id));
      if (fresh.length) {
        setNewIds((prev) => new Set([...prev, ...fresh.map((o) => o.id)]));
        for (const o of fresh) {
          toast.success(`New order ${o.number}`, {
            description: `${o.customer.shopName} · ${o.items.length} items · ${formatINR(orderTotals(o).payable)}`,
            action: { label: "Review", onClick: () => router.push(`/admin/orders/${o.id}`) },
            duration: 10000,
          });
        }
        if (typeof document !== "undefined") document.title = `(${fresh.length}) New order · MERK Admin`;
      }
    }
    known.current = ids;
  }, [data, router]);

  const value = useMemo<AdminData>(
    () => ({
      orders: data?.orders ?? [],
      loading: loading && !data,
      lastUpdated,
      refresh,
      newIds,
      markSeen: (id) =>
        setNewIds((prev) => {
          if (!prev.has(id)) return prev;
          const next = new Set(prev);
          next.delete(id);
          return next;
        }),
      upsert: (o) =>
        setData((prev) => (prev ? { ...prev, orders: prev.orders.map((x) => (x.id === o.id ? o : x)) } : prev)),
    }),
    [data, loading, lastUpdated, refresh, newIds, setData],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAdminData(): AdminData {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAdminData must be used within <AdminDataProvider>");
  return ctx;
}
