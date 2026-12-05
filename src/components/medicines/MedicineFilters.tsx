"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { CategoryId, Medicine } from "@/types/medicine";
import { CATEGORIES } from "@/data/categories";
import { MANUFACTURERS } from "@/data/medicines";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { applyFilters, PRICE_BUCKETS, type CatalogueFilters } from "./catalogue-params";

interface Props {
  /** Medicines matching the search query (before filters) — used for facet counts */
  base: Medicine[];
  filters: CatalogueFilters;
  onChange: (patch: Partial<CatalogueFilters>) => void;
  onReset: () => void;
}

function toggle<T>(list: T[], v: T): T[] {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

function Section({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="border-b border-line py-4 last:border-0">
      <div className="mb-2.5 flex items-center justify-between">
        <h3 className="font-heading text-[13px] font-bold tracking-wide text-navy uppercase">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

function CheckRow({ checked, onToggle, label, count }: { checked: boolean; onToggle: () => void; label: string; count: number }) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-2.5 rounded-md px-1.5 py-1.5 text-sm transition-colors hover:bg-canvas",
        count === 0 && !checked && "opacity-45",
      )}
    >
      <Checkbox checked={checked} onCheckedChange={onToggle} className="data-checked:border-medteal data-checked:bg-medteal" />
      <span className={cn("flex-1 truncate", checked ? "font-semibold text-navy" : "text-ink")}>{label}</span>
      <span className="num text-xs text-subtle">{count}</span>
    </label>
  );
}

export function MedicineFilters({ base, filters, onChange, onReset }: Props) {
  const [mfrQuery, setMfrQuery] = useState("");
  const [showAllMfr, setShowAllMfr] = useState(false);

  const catCounts = useMemo(() => {
    const pool = applyFilters(base, filters, "categories");
    return Object.fromEntries(CATEGORIES.map((c) => [c.id, pool.filter((m) => m.category === c.id).length])) as Record<CategoryId, number>;
  }, [base, filters]);

  const mfrCounts = useMemo(() => {
    const pool = applyFilters(base, filters, "manufacturers");
    return Object.fromEntries(MANUFACTURERS.map((n) => [n, pool.filter((m) => m.manufacturer === n).length]));
  }, [base, filters]);

  const mfrList = useMemo(() => {
    const q = mfrQuery.trim().toLowerCase();
    const sorted = [...MANUFACTURERS].sort(
      (a, b) =>
        Number(filters.manufacturers.includes(b)) - Number(filters.manufacturers.includes(a)) || mfrCounts[b] - mfrCounts[a] || a.localeCompare(b),
    );
    return q ? sorted.filter((n) => n.toLowerCase().includes(q)) : sorted;
  }, [mfrQuery, filters.manufacturers, mfrCounts]);

  const visibleMfr = showAllMfr || mfrQuery ? mfrList : mfrList.slice(0, 8);
  const active = filters.categories.length + filters.manufacturers.length + Number(filters.inStockOnly) + Number(!!filters.price);

  return (
    <div>
      <div className="flex items-center justify-between pb-1">
        <p className="font-heading text-base font-bold text-navy">Filters</p>
        {active > 0 && (
          <button type="button" onClick={onReset} className="text-xs font-semibold text-brand hover:underline">
            Clear all ({active})
          </button>
        )}
      </div>

      <Section title="Availability">
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-md px-1.5 py-1 text-sm text-ink">
          <span>In-stock items only</span>
          <button
            type="button"
            role="switch"
            aria-checked={filters.inStockOnly}
            onClick={() => onChange({ inStockOnly: !filters.inStockOnly })}
            className={cn(
              "relative h-5 w-9 shrink-0 rounded-full transition-colors",
              filters.inStockOnly ? "bg-medteal" : "bg-[#cfd8e3]",
            )}
          >
            <span
              className={cn(
                "absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow-sm transition-transform",
                filters.inStockOnly && "translate-x-4",
              )}
            />
          </button>
        </label>
      </Section>

      <Section title="Category">
        <div className="space-y-0.5">
          {CATEGORIES.map((c) => (
            <CheckRow
              key={c.id}
              label={c.name}
              count={catCounts[c.id]}
              checked={filters.categories.includes(c.id)}
              onToggle={() => onChange({ categories: toggle(filters.categories, c.id) })}
            />
          ))}
        </div>
      </Section>

      <Section title="Manufacturer">
        <div className="relative mb-2">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-subtle" />
          <input
            value={mfrQuery}
            onChange={(e) => setMfrQuery(e.target.value)}
            placeholder="Find manufacturer"
            aria-label="Find manufacturer"
            className="h-8 w-full rounded-md border border-line bg-canvas pr-2 pl-8 text-sm outline-none focus:border-medteal focus:bg-white"
          />
        </div>
        <div className="space-y-0.5">
          {visibleMfr.map((n) => (
            <CheckRow
              key={n}
              label={n}
              count={mfrCounts[n]}
              checked={filters.manufacturers.includes(n)}
              onToggle={() => onChange({ manufacturers: toggle(filters.manufacturers, n) })}
            />
          ))}
          {visibleMfr.length === 0 && <p className="px-1.5 py-2 text-xs text-subtle">No manufacturer found.</p>}
        </div>
        {!mfrQuery && mfrList.length > 8 && (
          <button type="button" onClick={() => setShowAllMfr((v) => !v)} className="mt-1.5 px-1.5 text-xs font-semibold text-brand hover:underline">
            {showAllMfr ? "Show fewer" : `Show all ${mfrList.length}`}
          </button>
        )}
      </Section>

      <Section title="Wholesale rate">
        <div className="flex flex-wrap gap-1.5">
          {PRICE_BUCKETS.map((b) => {
            const on = filters.price === b.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => onChange({ price: on ? null : b.id })}
                aria-pressed={on}
                className={cn(
                  "rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors",
                  on ? "border-medteal bg-mint text-medteal-dark" : "border-line bg-white text-ink hover:border-[#cfd8e3] hover:bg-canvas",
                )}
              >
                {b.label}
              </button>
            );
          })}
        </div>
      </Section>
    </div>
  );
}
