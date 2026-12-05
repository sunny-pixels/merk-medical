"use client";

import { Plus, ShoppingCart } from "lucide-react";
import type { Medicine } from "@/types/medicine";
import { useCart } from "@/context/CartContext";
import { cn } from "@/lib/utils";
import { QuantityStepper } from "./QuantityStepper";

/** "Add" button that turns into a quantity stepper once the item is in the cart. */
export function AddToCart({ medicine, size = "md", className }: { medicine: Medicine; size?: "sm" | "md"; className?: string }) {
  const { getQty, add, increment, decrement, setQty, remove } = useCart();
  const qty = getQty(medicine.id);
  const out = medicine.stock === "out_of_stock";

  if (qty > 0) {
    return (
      <QuantityStepper
        size={size}
        value={qty}
        onIncrement={() => increment(medicine.id)}
        onDecrement={() => decrement(medicine.id)}
        onChange={(n) => setQty(medicine.id, n)}
        onRemove={() => remove(medicine.id)}
        label={`${medicine.name} quantity`}
        className={cn("w-full justify-between", className)}
      />
    );
  }

  return (
    <button
      type="button"
      disabled={out}
      onClick={() => add(medicine.id)}
      className={cn(
        "group/add inline-flex w-full items-center justify-center gap-2 rounded-lg font-semibold transition-all",
        size === "sm" ? "h-8 px-3 text-xs" : "h-10 px-4 text-sm",
        out
          ? "cursor-not-allowed border border-line bg-muted text-subtle"
          : "bg-brand text-white shadow-[0_1px_0_rgb(255_255_255/0.15)_inset,0_1px_2px_rgb(16_42_67/0.2)] hover:bg-brand-dark active:translate-y-px",
        className,
      )}
    >
      {out ? (
        "Out of stock"
      ) : (
        <>
          {size === "sm" ? <Plus className="size-3.5" /> : <ShoppingCart className="size-4 transition-transform group-hover/add:-rotate-6" />}
          Add to cart
        </>
      )}
    </button>
  );
}
