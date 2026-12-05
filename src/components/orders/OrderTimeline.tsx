import { Check, X } from "lucide-react";
import type { Order } from "@/types/order";
import { STATUS_META, STATUS_STEPS, statusTime } from "@/lib/orders";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Placed → Confirmed → Billed → Dispatched → Delivered progress tracker. */
export function OrderTimeline({ order }: { order: Order }) {
  if (order.status === "cancelled") {
    const at = statusTime(order, "cancelled");
    return (
      <div className="flex items-start gap-3 rounded-xl border border-danger/20 bg-danger-soft p-4">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-danger text-white">
          <X className="size-4" />
        </span>
        <div>
          <p className="font-semibold text-danger">Order cancelled</p>
          <p className="text-sm text-ink">{order.cancelReason}</p>
          {at && <p className="num mt-0.5 text-xs text-subtle">{formatDateTime(at)}</p>}
        </div>
      </div>
    );
  }
  const current = STATUS_STEPS.indexOf(order.status as (typeof STATUS_STEPS)[number]);
  return (
    <ol className="grid gap-4 sm:grid-cols-5 sm:gap-0">
      {STATUS_STEPS.map((s, i) => {
        const done = i <= current;
        const active = i === current;
        const at = statusTime(order, s);
        return (
          <li key={s} className="relative flex gap-3 sm:flex-col sm:items-center sm:gap-2 sm:text-center">
            {i < STATUS_STEPS.length - 1 && (
              <span
                className={cn(
                  "absolute top-8 left-[15px] h-[calc(100%-8px)] w-0.5 sm:top-[15px] sm:left-[calc(50%+18px)] sm:h-0.5 sm:w-[calc(100%-36px)]",
                  i < current ? "bg-medteal" : "bg-line",
                )}
                aria-hidden="true"
              />
            )}
            <span
              className={cn(
                "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition-colors",
                done ? "border-medteal bg-medteal text-white" : "border-line bg-white text-subtle",
                active && "ring-4 ring-medteal/20",
              )}
            >
              {done ? <Check className="size-4" /> : i + 1}
            </span>
            <div>
              <p className={cn("text-sm font-semibold", done ? "text-navy" : "text-subtle")}>{STATUS_META[s].label}</p>
              <p className="num text-[11px] text-subtle">{at ? formatDateTime(at) : active ? "" : "Pending"}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
