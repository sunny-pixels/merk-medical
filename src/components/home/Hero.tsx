import Link from "next/link";
import { ArrowRight, CalendarClock, FileCheck2, ShoppingCart, Zap } from "lucide-react";
import { MEDICINE_MAP } from "@/data/medicines";
import { calculateInvoice } from "@/lib/calculations";
import { formatINR } from "@/lib/format";
import { MedicineSearch } from "@/components/medicines/MedicineSearch";
import { MedicinePack } from "@/components/medicines/MedicinePack";

const QUICK_SEARCHES = ["Dolo 650", "Pantoprazole", "Azithromycin", "Metformin", "ORS", "Cetirizine"];

const SAMPLE_ORDER = [
  { medicine: MEDICINE_MAP["dolo-650"], qty: 20 },
  { medicine: MEDICINE_MAP["pan-40"], qty: 10 },
  { medicine: MEDICINE_MAP["azithral-500"], qty: 6 },
  { medicine: MEDICINE_MAP["electral-ors"], qty: 25 },
];

export function Hero() {
  const sample = calculateInvoice(SAMPLE_ORDER);
  return (
    <section className="relative overflow-hidden border-b border-line bg-white">
      <div className="bg-dots pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
      <div className="pointer-events-none absolute -top-40 right-[-10%] size-[520px] rounded-full bg-mint blur-3xl" />

      <div className="container-page relative grid grid-cols-[minmax(0,1fr)] items-center gap-12 py-14 lg:grid-cols-[1.08fr_1fr] lg:py-20">
        <div className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full border border-medteal/25 bg-mint px-3 py-1 text-xs font-semibold text-medteal-dark">
            <span className="size-1.5 rounded-full bg-medteal" />
            Wholesale supply for pharmacies & medical stores
          </span>
          <h1 className="mt-5 text-[2.35rem] leading-[1.08] font-extrabold sm:text-5xl lg:text-[3.6rem]">
            Your Trusted Partner in{" "}
            <span className="relative text-brand sm:whitespace-nowrap">
              Wholesale Healthcare.
              <svg viewBox="0 0 300 12" className="absolute -bottom-2 left-0 h-3 w-full text-medteal/60" preserveAspectRatio="none" aria-hidden="true">
                <path d="M2 9c60-6 140-8 296-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-subtle">
            Discover, order, and manage your medicine requirements with a faster and simpler wholesale ordering experience.
          </p>

          <MedicineSearch variant="hero" className="mt-8 max-w-xl" placeholder="Search Dolo 650, pantoprazole, Cipla…" />
          <div className="mt-3 flex max-w-xl flex-wrap items-center gap-2 text-xs">
            <span className="text-subtle">Popular:</span>
            {QUICK_SEARCHES.map((q) => (
              <Link
                key={q}
                href={`/medicines?q=${encodeURIComponent(q)}`}
                className="rounded-md border border-line bg-white px-2 py-1 font-medium text-ink transition-colors hover:border-medteal/40 hover:bg-mint hover:text-medteal-dark"
              >
                {q}
              </Link>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/medicines"
              className="group inline-flex h-12 items-center gap-2 rounded-lg bg-navy px-6 text-sm font-semibold text-white shadow-lift transition-colors hover:bg-navy-700"
            >
              Explore Medicines <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/cart"
              className="inline-flex h-12 items-center gap-2 rounded-lg border border-line bg-white px-6 text-sm font-semibold text-navy shadow-card transition-colors hover:border-[#cfd8e3] hover:bg-canvas"
            >
              <ShoppingCart className="size-4" /> View Cart
            </Link>
          </div>

          <ul className="mt-10 grid max-w-xl grid-cols-1 gap-4 text-sm sm:grid-cols-3">
            {[
              { icon: Zap, title: "Bill in minutes", text: "Search → cart → invoice" },
              { icon: CalendarClock, title: "Batch & expiry", text: "On every invoice line" },
              { icon: FileCheck2, title: "Live tracking", text: "Placed to delivered" },
            ].map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                  <Icon className="size-4" />
                </span>
                <span>
                  <span className="block font-semibold text-navy">{title}</span>
                  <span className="text-xs text-subtle">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Product visual: a live-looking order turning into a bill */}
        <div className="relative mx-auto mb-14 w-full max-w-[520px] lg:mx-0 lg:ml-auto" aria-hidden="true">
          <div className="relative rounded-2xl border border-line bg-white p-5 shadow-pop">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-subtle uppercase">Current order</p>
                <p className="font-heading text-lg font-bold text-navy">City Care Pharmacy</p>
              </div>
              <span className="rounded-md bg-success-soft px-2 py-1 text-[11px] font-semibold text-success">4 items · ready to order</span>
            </div>
            <ul className="mt-4 divide-y divide-line">
              {sample.lines.map((l) => (
                <li key={l.medicine.id} className="flex items-center gap-3 py-2.5">
                  <MedicinePack medicine={l.medicine} size="sm" className="size-11 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{l.medicine.name}</p>
                    <p className="truncate text-xs text-subtle">
                      {l.medicine.packing} · Batch {l.medicine.batch}
                    </p>
                  </div>
                  <span className="num rounded-md bg-canvas px-2 py-1 text-xs font-semibold text-navy">× {l.qty}</span>
                  <span className="num w-20 text-right text-sm font-semibold text-navy">{formatINR(l.amount)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-canvas p-3 text-xs">
              <div>
                <p className="text-subtle">Taxable</p>
                <p className="num font-semibold text-ink">{formatINR(sample.taxable)}</p>
              </div>
              <div>
                <p className="text-subtle">GST</p>
                <p className="num font-semibold text-ink">{formatINR(sample.totalTax)}</p>
              </div>
              <div className="text-right">
                <p className="text-subtle">Payable</p>
                <p className="num font-heading text-base font-extrabold text-navy">{formatINR(sample.payable)}</p>
              </div>
            </div>
          </div>

          <div className="absolute -bottom-16 -left-4 w-56 rounded-xl border border-line bg-white p-3.5 shadow-lift sm:-left-10">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-navy text-white">
                <FileCheck2 className="size-4.5" />
              </span>
              <div>
                <p className="text-sm font-bold text-navy">Order confirmed</p>
                <p className="num text-[11px] text-subtle">ORD-1004 · Bill S1205 ready</p>
              </div>
            </div>
            <div className="mt-3 space-y-1.5">
              <div className="h-1.5 w-full rounded-full bg-line" />
              <div className="h-1.5 w-4/5 rounded-full bg-line" />
              <div className="h-1.5 w-3/5 rounded-full bg-medteal/40" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
