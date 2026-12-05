import type { Medicine } from "@/types/medicine";
import { CATEGORY_MAP } from "@/data/categories";
import { discountPercent, formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { AddToCart } from "./AddToCart";
import { MedicinePack } from "./MedicinePack";
import { StockBadge } from "./StockBadge";

export function MedicineCard({ medicine: m, className }: { medicine: Medicine; className?: string }) {
  const off = discountPercent(m.mrp, m.rate);
  return (
    <article
      className={cn(
        "group flex h-full flex-col rounded-xl border border-line bg-white p-3 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-[#d3dce7] hover:shadow-lift",
        m.stock === "out_of_stock" && "opacity-80",
        className,
      )}
    >
      <div className="relative">
        <MedicinePack medicine={m} className="aspect-[4/3] w-full transition-transform duration-300" />
        <span className="num absolute top-2 right-2 rounded-md bg-medteal px-1.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
          {off}% OFF
        </span>
      </div>

      <div className="flex flex-1 flex-col px-1 pt-3">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-[11px] font-semibold tracking-wide text-subtle uppercase">{CATEGORY_MAP[m.category].name}</span>
          <StockBadge status={m.stock} />
        </div>
        <h3 className="mt-1.5 font-heading text-[0.98rem] leading-snug font-bold text-navy">{m.name}</h3>
        <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-subtle" title={m.composition}>
          {m.composition}
        </p>
        <dl className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
          <div className="min-w-0">
            <dt className="text-subtle/80">Manufacturer</dt>
            <dd className="truncate font-medium text-ink">{m.manufacturer}</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-subtle/80">Packing</dt>
            <dd className="truncate font-medium text-ink" title={m.packing}>{m.packing}</dd>
          </div>
        </dl>

        <div className="mt-auto pt-3">
          <div className="flex items-end justify-between gap-2 border-t border-dashed border-line pt-3">
            <div>
              <p className="text-[11px] font-medium text-subtle">Wholesale rate</p>
              <p className="num font-heading text-xl leading-tight font-bold text-navy">{formatINR(m.rate)}</p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-subtle">MRP</p>
              <p className="num text-sm text-subtle line-through decoration-subtle/60">{formatINR(m.mrp)}</p>
            </div>
          </div>
          <p className="mt-1 text-[11px] text-subtle">
            per {m.packSize} · GST {m.gstRate}%{m.tradeDiscount > 0 && <span className="font-semibold text-medteal-dark"> · +{m.tradeDiscount}% trade disc.</span>}
          </p>
          <AddToCart medicine={m} className="mt-3" />
        </div>
      </div>
    </article>
  );
}
