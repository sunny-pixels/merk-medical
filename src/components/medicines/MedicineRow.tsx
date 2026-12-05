import type { Medicine } from "@/types/medicine";
import { discountPercent, formatINR } from "@/lib/format";
import { AddToCart } from "./AddToCart";
import { MedicinePack } from "./MedicinePack";
import { StockBadge } from "./StockBadge";

/** Dense list row for fast repeat ordering. */
export function MedicineRow({ medicine: m }: { medicine: Medicine }) {
  return (
    <div className="grid grid-cols-[48px_1fr_auto] items-center gap-3 px-3 py-3 transition-colors hover:bg-canvas sm:px-4 md:grid-cols-[48px_minmax(0,2.4fr)_minmax(0,1.1fr)_110px_120px_150px]">
      <MedicinePack medicine={m} size="sm" className="size-12" />
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="truncate font-heading text-sm font-bold text-navy">{m.name}</h3>
          {m.rx && <span className="rounded bg-danger-soft px-1 text-[10px] font-bold text-danger">Rx</span>}
        </div>
        <p className="truncate text-xs text-subtle">{m.composition}</p>
        <p className="mt-0.5 truncate text-xs text-subtle md:hidden">
          {m.manufacturer} · {m.packing}
        </p>
        <p className="num mt-1 text-sm font-bold text-navy md:hidden">
          {formatINR(m.rate)} <span className="text-xs font-normal text-subtle line-through">{formatINR(m.mrp)}</span>
        </p>
      </div>
      <div className="hidden min-w-0 text-xs md:block">
        <p className="truncate font-medium text-ink">{m.manufacturer}</p>
        <p className="truncate text-subtle">{m.packing}</p>
      </div>
      <div className="hidden md:block">
        <StockBadge status={m.stock} />
      </div>
      <div className="hidden text-right md:block">
        <p className="num text-sm font-bold text-navy">{formatINR(m.rate)}</p>
        <p className="num text-[11px] text-subtle">
          <span className="line-through">{formatINR(m.mrp)}</span>{" "}
          <span className="font-semibold text-medteal-dark">{discountPercent(m.mrp, m.rate)}%</span>
        </p>
      </div>
      <div className="w-[120px] md:w-auto">
        <AddToCart medicine={m} size="sm" />
      </div>
    </div>
  );
}
