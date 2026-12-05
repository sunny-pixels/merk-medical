import type { StockStatus } from "@/types/medicine";
import { cn } from "@/lib/utils";

const STOCK: Record<StockStatus, { label: string; cls: string; dot: string }> = {
  in_stock: { label: "In stock", cls: "bg-success-soft text-success", dot: "bg-success" },
  low_stock: { label: "Low stock", cls: "bg-warning-soft text-warning", dot: "bg-warning" },
  out_of_stock: { label: "Out of stock", cls: "bg-danger-soft text-danger", dot: "bg-danger" },
};

export function StockBadge({ status, className }: { status: StockStatus; className?: string }) {
  const s = STOCK[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold", s.cls, className)}>
      <span className={cn("size-1.5 rounded-full", s.dot)} />
      {s.label}
    </span>
  );
}

export function Highlight({ parts }: { parts: { text: string; match: boolean }[] }) {
  return (
    <>
      {parts.map((p, i) =>
        p.match ? (
          <mark key={i} className="rounded-[3px] bg-mint px-0.5 text-medteal-dark">
            {p.text}
          </mark>
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </>
  );
}
