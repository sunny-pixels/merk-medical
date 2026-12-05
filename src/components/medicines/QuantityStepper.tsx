"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { BILLING_CONFIG } from "@/lib/calculations";
import { cn } from "@/lib/utils";

interface Props {
  value: number;
  onIncrement: () => void;
  onDecrement: () => void;
  onChange: (qty: number) => void;
  /** When provided, the minus button becomes a remove button at qty 1. */
  onRemove?: () => void;
  size?: "sm" | "md";
  className?: string;
  label?: string;
}

export function QuantityStepper({ value, onIncrement, onDecrement, onChange, onRemove, size = "md", className, label = "Quantity" }: Props) {
  const [draft, setDraft] = useState<string | null>(null);
  const atMin = value <= BILLING_CONFIG.minQty;
  const showRemove = atMin && onRemove;

  const commit = () => {
    if (draft === null) return;
    const n = parseInt(draft, 10);
    if (Number.isFinite(n)) onChange(n);
    setDraft(null);
  };

  const btn =
    "flex items-center justify-center text-navy transition-colors hover:bg-white hover:text-brand disabled:pointer-events-none disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50";
  const h = size === "sm" ? "h-8" : "h-10";
  const w = size === "sm" ? "w-8" : "w-10";

  return (
    <div
      className={cn("inline-flex items-center rounded-lg border border-line bg-canvas p-0.5", h, className)}
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        className={cn(btn, "h-full rounded-md", w, showRemove && "hover:text-danger")}
        onClick={showRemove ? onRemove : onDecrement}
        disabled={atMin && !onRemove}
        aria-label={showRemove ? "Remove from cart" : "Decrease quantity"}
      >
        {showRemove ? <Trash2 className="size-3.5" /> : <Minus className="size-3.5" />}
      </button>
      <input
        inputMode="numeric"
        aria-label={label}
        className={cn(
          "num h-full min-w-0 bg-transparent text-center font-semibold text-navy outline-none",
          size === "sm" ? "w-9 text-sm" : "w-11 text-[0.95rem]",
        )}
        value={draft ?? String(value)}
        onChange={(e) => setDraft(e.target.value.replace(/\D/g, "").slice(0, 3))}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") (e.target as HTMLInputElement).blur();
          if (e.key === "ArrowUp") { e.preventDefault(); onIncrement(); }
          if (e.key === "ArrowDown") { e.preventDefault(); onDecrement(); }
        }}
        onFocus={(e) => e.target.select()}
      />
      <button
        type="button"
        className={cn(btn, "h-full rounded-md", w)}
        onClick={onIncrement}
        disabled={value >= BILLING_CONFIG.maxQty}
        aria-label="Increase quantity"
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}
