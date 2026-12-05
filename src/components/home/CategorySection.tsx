import Link from "next/link";
import { ArrowUpRight, Citrus, Droplets, HeartPulse, Microscope, Sparkles, Syringe, Thermometer, Utensils, Wind, type LucideIcon } from "lucide-react";
import type { CategoryId } from "@/types/medicine";
import { CATEGORIES, CATEGORY_TINT } from "@/data/categories";
import { MEDICINES } from "@/data/medicines";

const ICONS: Record<CategoryId, LucideIcon> = {
  "pain-fever": Thermometer,
  antibiotics: Microscope,
  "allergy-respiratory": Wind,
  gastro: Utensils,
  "diabetes-thyroid": Syringe,
  cardiac: HeartPulse,
  vitamins: Citrus,
  "hydration-first-aid": Droplets,
  "skin-care": Sparkles,
};

export function CategorySection() {
  return (
    <section id="categories" className="scroll-mt-28 py-16 lg:py-20">
      <div className="container-page">
        <SectionHeading
          eyebrow="Browse by therapy"
          title="Featured categories"
          text="Jump straight to the shelves you restock most often."
          href="/medicines"
          linkLabel="All medicines"
        />
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
          {CATEGORIES.map((c, i) => {
            const Icon = ICONS[c.id];
            const tint = CATEGORY_TINT[c.id];
            const count = MEDICINES.filter((m) => m.category === c.id).length;
            return (
              <Link
                key={c.id}
                href={`/medicines?category=${c.id}`}
                className={`group relative flex flex-col rounded-xl border border-line bg-white p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-[#d3dce7] hover:shadow-lift ${i === 0 ? "lg:row-span-2 lg:justify-between lg:p-5" : ""}`}
              >
                <span className="flex size-11 items-center justify-center rounded-lg" style={{ backgroundColor: tint.bg, color: tint.deep }}>
                  <Icon className="size-5" />
                </span>
                <div className={i === 0 ? "mt-4 lg:mt-auto" : "mt-4"}>
                  <h3 className="text-[0.95rem] font-bold">{c.name}</h3>
                  <p className="mt-0.5 text-xs text-subtle">{c.short}</p>
                  {i === 0 && <p className="mt-3 hidden text-sm leading-relaxed text-subtle lg:block">{c.description}</p>}
                  <p className="num mt-3 text-xs font-semibold text-brand">{count} products</p>
                </div>
                <ArrowUpRight className="absolute top-4 right-4 size-4 text-subtle opacity-0 transition-all group-hover:opacity-100" />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  text,
  href,
  linkLabel,
}: {
  eyebrow: string;
  title: string;
  text?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-xs font-semibold tracking-[0.16em] text-medteal-dark uppercase">{eyebrow}</p>
        <h2 className="mt-2 text-3xl font-extrabold sm:text-[2rem]">{title}</h2>
        {text && <p className="mt-2 max-w-xl text-subtle">{text}</p>}
      </div>
      {href && (
        <Link href={href} className="group inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-dark">
          {linkLabel} <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      )}
    </div>
  );
}
