import type { OrderStatus } from "@/types/order";
import { STATUS_META } from "@/lib/orders";
import { cn } from "@/lib/utils";

export function StatusPill({ status, className, pulse }: { status: OrderStatus; className?: string; pulse?: boolean }) {
  const s = STATUS_META[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap", s.pill, className)}>
      <span className={cn("relative size-1.5 rounded-full", s.dot)}>
        {pulse && <span className={cn("absolute inset-0 animate-ping rounded-full", s.dot)} />}
      </span>
      {s.label}
    </span>
  );
}
