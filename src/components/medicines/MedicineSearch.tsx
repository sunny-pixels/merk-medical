"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Check, CornerDownLeft, Plus, Search, X } from "lucide-react";
import { MEDICINES, POPULAR_MEDICINES } from "@/data/medicines";
import { highlightParts, searchMedicines, type MatchField } from "@/lib/search";
import { discountPercent, formatINR } from "@/lib/format";
import { useCart } from "@/context/CartContext";
import { cn } from "@/lib/utils";
import { MedicinePack } from "./MedicinePack";
import { Highlight } from "./StockBadge";

const FIELD_LABEL: Record<MatchField, string> = {
  name: "Brand",
  generic: "Generic",
  composition: "Composition",
  manufacturer: "Manufacturer",
  category: "Category",
};

interface Props {
  variant?: "hero" | "nav" | "page";
  /** Controlled value (catalogue page). Omit for self-managed input. */
  value?: string;
  onValueChange?: (value: string) => void;
  /** Called on Enter / search button. Defaults to navigating to the catalogue. */
  onSubmit?: (value: string) => void;
  placeholder?: string;
  className?: string;
  /** Enable the "/" keyboard shortcut to focus this field */
  shortcut?: boolean;
}

export function MedicineSearch({
  variant = "page",
  value,
  onValueChange,
  onSubmit,
  placeholder = "Search by brand, generic, composition or manufacturer…",
  className,
  shortcut = false,
}: Props) {
  const router = useRouter();
  const { add, getQty } = useCart();
  const [internal, setInternal] = useState("");
  const query = value ?? internal;
  const setQuery = (v: string) => (onValueChange ? onValueChange(v) : setInternal(v));

  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  const hits = useMemo(() => {
    if (!query.trim()) return POPULAR_MEDICINES.slice(0, 5).map((m) => ({ medicine: m, field: "name" as MatchField, score: 0 }));
    return searchMedicines(MEDICINES, query).slice(0, 6);
  }, [query]);

  useEffect(() => {
    if (!shortcut) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) && !target.isContentEditable) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut]);

  const submit = (q: string) => {
    setOpen(false);
    if (onSubmit) onSubmit(q);
    else router.push(q.trim() ? `/medicines?q=${encodeURIComponent(q.trim())}` : "/medicines");
  };

  const choose = (name: string) => {
    setQuery(name);
    submit(name);
    inputRef.current?.blur();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(hits.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(-1, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (active >= 0 && hits[active]) choose(hits[active].medicine.name);
      else submit(query);
    } else if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  const showPanel = open && hits.length > 0;
  const noResults = open && query.trim() && hits.length === 0;

  const sizes = {
    hero: "h-14 pl-12 pr-32 text-base rounded-xl",
    page: "h-13 pl-12 pr-28 text-[0.95rem] rounded-xl",
    nav: "h-10 pl-10 pr-10 text-sm rounded-lg",
  }[variant];

  return (
    <div className={cn("relative w-full", className)}>
      <div className="relative">
        <Search
          className={cn(
            "pointer-events-none absolute top-1/2 -translate-y-1/2 text-subtle",
            variant === "nav" ? "left-3 size-4" : "left-4 size-5",
          )}
        />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          aria-label="Search medicines"
          autoComplete="off"
          spellCheck={false}
          value={query}
          placeholder={placeholder}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={onKeyDown}
          className={cn(
            "w-full border bg-white text-ink placeholder:text-subtle/80 outline-none transition-[box-shadow,border-color] [&::-webkit-search-cancel-button]:hidden",
            "border-line shadow-card hover:border-[#cfd8e3] focus:border-medteal focus:ring-4 focus:ring-medteal/12",
            sizes,
          )}
        />
        <div className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-1.5">
          {query && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              className="flex size-7 items-center justify-center rounded-md text-subtle hover:bg-muted hover:text-ink"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </button>
          )}
          {shortcut && !query && variant !== "hero" && (
            <kbd className="hidden h-6 items-center rounded-md border border-line bg-canvas px-2 font-mono text-[11px] text-subtle sm:flex">
              /
            </kbd>
          )}
          {variant !== "nav" && (
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => submit(query)}
              className={cn(
                "flex items-center gap-1.5 rounded-lg bg-navy font-semibold text-white transition-colors hover:bg-navy-700",
                variant === "hero" ? "h-10 px-5 text-sm" : "h-9 px-4 text-sm",
              )}
            >
              Search
            </button>
          )}
        </div>
      </div>

      {(showPanel || noResults) && (
        <div
          className="absolute inset-x-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-xl border border-line bg-white shadow-pop animate-in fade-in-0 slide-in-from-top-1 duration-150"
          onMouseDown={(e) => e.preventDefault()}
        >
          {noResults ? (
            <div className="px-4 py-6 text-center text-sm text-subtle">
              No medicines match <span className="font-semibold text-ink">“{query}”</span>. Try a generic name or manufacturer.
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between border-b border-line/70 px-4 py-2 text-[11px] font-semibold tracking-wider text-subtle uppercase">
                <span>{query.trim() ? "Suggestions" : "Frequently ordered"}</span>
                <span className="hidden items-center gap-1 normal-case tracking-normal sm:flex">
                  <CornerDownLeft className="size-3" /> to search
                </span>
              </div>
              <ul id={listId} role="listbox" className="max-h-[min(420px,60vh)] overflow-y-auto py-1">
                {hits.map(({ medicine: m, field }, i) => {
                  const inCart = getQty(m.id) > 0;
                  const out = m.stock === "out_of_stock";
                  return (
                    <li
                      key={m.id}
                      id={`${listId}-${i}`}
                      role="option"
                      aria-selected={active === i}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => choose(m.name)}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 px-3 py-2.5 transition-colors",
                        active === i ? "bg-canvas" : "bg-white",
                      )}
                    >
                      <MedicinePack medicine={m} size="sm" className="size-11 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-semibold text-ink">
                            <Highlight parts={highlightParts(m.name, query)} />
                          </p>
                          {query.trim() && field !== "name" && (
                            <span className="hidden shrink-0 rounded bg-brand-soft px-1.5 py-px text-[10px] font-semibold text-brand sm:inline">
                              {FIELD_LABEL[field]}
                            </span>
                          )}
                        </div>
                        <p className="truncate text-xs text-subtle">
                          <Highlight parts={highlightParts(m.composition, query)} /> ·{" "}
                          <Highlight parts={highlightParts(m.manufacturer, query)} />
                        </p>
                      </div>
                      <div className="hidden shrink-0 text-right sm:block">
                        <p className="num text-sm font-semibold text-navy">{formatINR(m.rate)}</p>
                        <p className="num text-[11px] text-subtle">
                          <span className="line-through">{formatINR(m.mrp)}</span>{" "}
                          <span className="font-semibold text-medteal-dark">{discountPercent(m.mrp, m.rate)}% off</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={out}
                        onClick={(e) => {
                          e.stopPropagation();
                          add(m.id);
                        }}
                        className={cn(
                          "flex h-8 shrink-0 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold transition-colors",
                          out
                            ? "cursor-not-allowed bg-muted text-subtle"
                            : inCart
                              ? "bg-mint text-medteal-dark hover:bg-[#d6f0e9]"
                              : "bg-brand-soft text-brand hover:bg-brand hover:text-white",
                        )}
                        aria-label={out ? `${m.name} out of stock` : `Add ${m.name} to cart`}
                      >
                        {out ? "Out" : inCart ? <><Check className="size-3.5" /> {getQty(m.id)}</> : <><Plus className="size-3.5" /> Add</>}
                      </button>
                    </li>
                  );
                })}
              </ul>
              {query.trim() && (
                <button
                  type="button"
                  onClick={() => submit(query)}
                  className="flex w-full items-center justify-between border-t border-line/70 px-4 py-2.5 text-sm font-medium text-brand hover:bg-canvas"
                >
                  <span>
                    See all results for <span className="font-semibold">“{query.trim()}”</span>
                  </span>
                  <ArrowUpRight className="size-4" />
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
