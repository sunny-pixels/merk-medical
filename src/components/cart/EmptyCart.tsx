import Link from "next/link";
import { ShoppingBasket } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyCart({ compact = false, onNavigate }: { compact?: boolean; onNavigate?: () => void }) {
  return (
    <div className={cn("flex flex-col items-center text-center", compact ? "px-6 py-12" : "px-6 py-20")}>
      <div className="relative">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-mint text-medteal-dark">
          <ShoppingBasket className="size-8" />
        </div>
        <span className="absolute -right-1 -bottom-1 flex size-6 items-center justify-center rounded-full border-2 border-white bg-navy text-[11px] font-bold text-white">
          0
        </span>
      </div>
      <h3 className="mt-5 text-lg font-bold">Your order is empty</h3>
      <p className="mt-1 max-w-xs text-sm text-subtle">
        Search the catalogue and add medicines — your wholesale bill builds itself as you go.
      </p>
      <Link
        href="/medicines"
        onClick={onNavigate}
        className="mt-6 inline-flex h-10 items-center rounded-lg bg-brand px-5 text-sm font-semibold text-white hover:bg-brand-dark"
      >
        Browse medicines
      </Link>
    </div>
  );
}
