"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LayoutGrid, List, PackageSearch, SlidersHorizontal, X } from "lucide-react";
import type { CategoryId } from "@/types/medicine";
import { CATEGORIES, CATEGORY_MAP } from "@/data/categories";
import { MEDICINES } from "@/data/medicines";
import { searchMedicines } from "@/lib/search";
import { discountPercent } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { MedicineSearch } from "./MedicineSearch";
import { MedicineFilters } from "./MedicineFilters";
import { MedicineCard } from "./MedicineCard";
import { MedicineRow } from "./MedicineRow";
import { applyFilters, PRICE_BUCKETS, SORT_OPTIONS, type CatalogueFilters, type SortValue } from "./catalogue-params";

const VALID_CATS = new Set(CATEGORIES.map((c) => c.id));
const list = (v: string | null) => (v ? v.split(",").filter(Boolean) : []);

function readFilters(params: URLSearchParams): CatalogueFilters {
  const sort = params.get("sort") as SortValue | null;
  return {
    categories: list(params.get("category")).filter((c): c is CategoryId => VALID_CATS.has(c as CategoryId)),
    manufacturers: list(params.get("mfr")),
    inStockOnly: params.get("stock") === "in",
    price: PRICE_BUCKETS.some((b) => b.id === params.get("price")) ? params.get("price") : null,
    sort: SORT_OPTIONS.some((o) => o.value === sort) ? (sort as SortValue) : "relevance",
    view: params.get("view") === "list" ? "list" : "grid",
  };
}

export function MedicineCatalogue() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const filters = useMemo(() => readFilters(new URLSearchParams(params.toString())), [params]);
  const urlQuery = params.get("q") ?? "";

  const [query, setQuery] = useState(urlQuery);
  const [mobileFilters, setMobileFilters] = useState(false);

  const writeParams = (mutate: (p: URLSearchParams) => void) => {
    const next = new URLSearchParams(params.toString());
    mutate(next);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  // Mirror the search box into the URL (debounced) so results are shareable & survive refresh.
  useEffect(() => {
    if (query.trim() === urlQuery.trim()) return;
    const t = setTimeout(() => {
      writeParams((p) => (query.trim() ? p.set("q", query.trim()) : p.delete("q")));
    }, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const update = (patch: Partial<CatalogueFilters>) =>
    writeParams((p) => {
      const f = { ...filters, ...patch };
      const set = (k: string, v: string | null) => (v ? p.set(k, v) : p.delete(k));
      set("category", f.categories.join(",") || null);
      set("mfr", f.manufacturers.join(",") || null);
      set("stock", f.inStockOnly ? "in" : null);
      set("price", f.price);
      set("sort", f.sort === "relevance" ? null : f.sort);
      set("view", f.view === "list" ? "list" : null);
    });

  const reset = () =>
    writeParams((p) => ["category", "mfr", "stock", "price"].forEach((k) => p.delete(k)));

  const base = useMemo(() => searchMedicines(MEDICINES, query).map((h) => h.medicine), [query]);

  const results = useMemo(() => {
    const filtered = applyFilters(base, filters);
    const sorted = [...filtered];
    switch (filters.sort) {
      case "price-asc":
        sorted.sort((a, b) => a.rate - b.rate);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.rate - a.rate);
        break;
      case "discount":
        sorted.sort((a, b) => discountPercent(b.mrp, b.rate) - discountPercent(a.mrp, a.rate));
        break;
      case "name":
        sorted.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        if (!query.trim()) {
          // Default browse order: available first, popular first
          const rank = { in_stock: 0, low_stock: 1, out_of_stock: 2 } as const;
          sorted.sort((a, b) => rank[a.stock] - rank[b.stock] || Number(!!b.popular) - Number(!!a.popular));
        }
    }
    return sorted;
  }, [base, filters, query]);

  const chips: { key: string; label: string; onRemove: () => void }[] = [
    ...filters.categories.map((c) => ({
      key: `c-${c}`,
      label: CATEGORY_MAP[c].name,
      onRemove: () => update({ categories: filters.categories.filter((x) => x !== c) }),
    })),
    ...filters.manufacturers.map((m) => ({
      key: `m-${m}`,
      label: m,
      onRemove: () => update({ manufacturers: filters.manufacturers.filter((x) => x !== m) }),
    })),
    ...(filters.inStockOnly ? [{ key: "stock", label: "In stock", onRemove: () => update({ inStockOnly: false }) }] : []),
    ...(filters.price
      ? [{ key: "price", label: PRICE_BUCKETS.find((b) => b.id === filters.price)!.label, onRemove: () => update({ price: null }) }]
      : []),
  ];

  const title =
    filters.categories.length === 1 && !query.trim() ? CATEGORY_MAP[filters.categories[0]].name : query.trim() ? "Search results" : "All medicines";

  return (
    <>
      {/* Search header */}
      <section className="border-b border-line bg-white">
        <div className="container-page py-6 sm:py-8">
          <p className="text-xs font-semibold tracking-[0.16em] text-medteal-dark uppercase">Medicine catalogue</p>
          <div className="mt-1.5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <h1 className="text-2xl font-extrabold sm:text-3xl">Find & order medicines</h1>
            <p className="text-sm text-subtle">
              Wholesale rates on {MEDICINES.length} illustrative SKUs · Press <kbd className="rounded border border-line bg-canvas px-1.5 font-mono text-[11px]">/</kbd> to search
            </p>
          </div>
          <MedicineSearch variant="page" value={query} onValueChange={setQuery} onSubmit={setQuery} shortcut className="mt-4" />
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            <CategoryPill active={!filters.categories.length} onClick={() => update({ categories: [] })}>
              All
            </CategoryPill>
            {CATEGORIES.map((c) => (
              <CategoryPill
                key={c.id}
                active={filters.categories.length === 1 && filters.categories[0] === c.id}
                onClick={() => update({ categories: [c.id] })}
              >
                {c.name}
              </CategoryPill>
            ))}
          </div>
        </div>
      </section>

      <div className="container-page grid gap-8 py-6 lg:grid-cols-[256px_1fr] lg:py-8">
        {/* Desktop filters */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-xl border border-line bg-white px-4 py-4 shadow-card [scrollbar-width:thin]">
            <MedicineFilters base={base} filters={filters} onChange={update} onReset={reset} />
          </div>
        </aside>

        <div className="min-w-0">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">{title}</h2>
              <p className="text-sm text-subtle" aria-live="polite">
                <span className="num font-semibold text-ink">{results.length}</span> {results.length === 1 ? "product" : "products"}
                {query.trim() && (
                  <>
                    {" "}for “<span className="font-medium text-ink">{query.trim()}</span>”
                  </>
                )}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Sheet open={mobileFilters} onOpenChange={setMobileFilters}>
                <SheetTrigger
                  render={
                    <button
                      type="button"
                      className="flex h-9 items-center gap-2 rounded-lg border border-line bg-white px-3 text-sm font-medium text-ink shadow-card hover:bg-canvas lg:hidden"
                    />
                  }
                >
                  <SlidersHorizontal className="size-4" /> Filters
                  {chips.length > 0 && <span className="num rounded bg-medteal px-1.5 text-[11px] font-bold text-white">{chips.length}</span>}
                </SheetTrigger>
                <SheetContent side="left" className="w-[88%] overflow-y-auto bg-white sm:max-w-sm">
                  <SheetHeader className="border-b border-line">
                    <SheetTitle className="font-heading text-lg font-bold text-navy">Refine results</SheetTitle>
                  </SheetHeader>
                  <div className="px-4">
                    <MedicineFilters base={base} filters={filters} onChange={update} onReset={reset} />
                  </div>
                  <div className="sticky bottom-0 mt-auto border-t border-line bg-white p-4">
                    <button
                      type="button"
                      onClick={() => setMobileFilters(false)}
                      className="h-11 w-full rounded-lg bg-navy text-sm font-semibold text-white hover:bg-navy-700"
                    >
                      Show {results.length} products
                    </button>
                  </div>
                </SheetContent>
              </Sheet>

              <Select value={filters.sort} onValueChange={(v) => v && update({ sort: v as SortValue })}>
                <SelectTrigger className="h-9! min-w-44 border-line bg-white shadow-card" aria-label="Sort products">
                  <span className="text-subtle">Sort:</span>
                  <SelectValue>{(v: string) => SORT_OPTIONS.find((o) => o.value === v)?.label}</SelectValue>
                </SelectTrigger>
                <SelectContent alignItemWithTrigger={false} align="end" className="bg-white">
                  {SORT_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="hidden h-9 items-center rounded-lg border border-line bg-white p-0.5 shadow-card sm:flex" role="group" aria-label="Layout">
                {(["grid", "list"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => update({ view: v })}
                    aria-pressed={filters.view === v}
                    aria-label={v === "grid" ? "Grid view" : "List view"}
                    className={cn(
                      "flex h-full w-8 items-center justify-center rounded-md transition-colors",
                      filters.view === v ? "bg-navy text-white" : "text-subtle hover:text-ink",
                    )}
                  >
                    {v === "grid" ? <LayoutGrid className="size-4" /> : <List className="size-4" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {chips.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {chips.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={c.onRemove}
                  className="group flex items-center gap-1.5 rounded-md border border-medteal/30 bg-mint py-1 pr-1.5 pl-2.5 text-xs font-medium text-medteal-dark hover:border-medteal"
                >
                  {c.label}
                  <X className="size-3.5 opacity-60 group-hover:opacity-100" />
                </button>
              ))}
              <button type="button" onClick={reset} className="px-1 text-xs font-semibold text-subtle hover:text-ink">
                Clear filters
              </button>
            </div>
          )}

          {/* Results */}
          {results.length === 0 ? (
            <EmptyResults
              query={query}
              onClear={() => {
                setQuery("");
                writeParams((p) => ["q", "category", "mfr", "stock", "price"].forEach((k) => p.delete(k)));
              }}
            />
          ) : filters.view === "list" ? (
            <div className="mt-5 divide-y divide-line overflow-hidden rounded-xl border border-line bg-white shadow-card">
              <div className="hidden grid-cols-[48px_minmax(0,2.4fr)_minmax(0,1.1fr)_110px_120px_150px] gap-3 bg-canvas px-4 py-2.5 text-[11px] font-semibold tracking-wider text-subtle uppercase md:grid">
                <span />
                <span>Medicine</span>
                <span>Manufacturer / Packing</span>
                <span>Stock</span>
                <span className="text-right">Rate / MRP</span>
                <span className="text-center">Order</span>
              </div>
              {results.map((m) => (
                <MedicineRow key={m.id} medicine={m} />
              ))}
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {results.map((m) => (
                <MedicineCard key={m.id} medicine={m} />
              ))}
            </div>
          )}

          <p className="mt-8 text-center text-xs text-subtle">
            Product details, prices, stock levels, batch numbers and expiry dates shown are illustrative demo data.
          </p>
        </div>
      </div>
    </>
  );
}

function CategoryPill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "shrink-0 rounded-lg border px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-colors",
        active ? "border-navy bg-navy text-white" : "border-line bg-white text-ink hover:border-[#cfd8e3] hover:bg-canvas",
      )}
    >
      {children}
    </button>
  );
}

function EmptyResults({ query, onClear }: { query: string; onClear: () => void }) {
  return (
    <div className="mt-5 flex flex-col items-center rounded-xl border border-dashed border-[#cfd8e3] bg-white px-6 py-16 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
        <PackageSearch className="size-7" />
      </div>
      <h3 className="mt-4 text-lg font-bold">No medicines found</h3>
      <p className="mt-1 max-w-sm text-sm text-subtle">
        {query.trim() ? (
          <>
            Nothing matches “<span className="font-medium text-ink">{query.trim()}</span>” with the current filters. Try a generic name like
            “paracetamol” or a manufacturer like “Cipla”.
          </>
        ) : (
          "No products match the selected filters."
        )}
      </p>
      <button type="button" onClick={onClear} className="mt-5 h-10 rounded-lg bg-navy px-5 text-sm font-semibold text-white hover:bg-navy-700">
        Clear search & filters
      </button>
    </div>
  );
}

export function CatalogueSkeleton() {
  return (
    <>
      <section className="border-b border-line bg-white">
        <div className="container-page py-8">
          <div className="h-3 w-32 animate-pulse rounded bg-muted" />
          <div className="mt-3 h-8 w-72 animate-pulse rounded bg-muted" />
          <div className="mt-4 h-13 w-full animate-pulse rounded-xl bg-muted" />
        </div>
      </section>
      <div className="container-page grid gap-8 py-8 lg:grid-cols-[256px_1fr]">
        <div className="hidden h-[520px] animate-pulse rounded-xl bg-white lg:block" />
        <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="rounded-xl border border-line bg-white p-3">
              <div className="aspect-[4/3] animate-pulse rounded-xl bg-muted" />
              <div className="mt-3 h-4 w-2/3 animate-pulse rounded bg-muted" />
              <div className="mt-2 h-3 w-full animate-pulse rounded bg-muted" />
              <div className="mt-6 h-10 animate-pulse rounded-lg bg-muted" />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
