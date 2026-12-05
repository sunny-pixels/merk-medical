import Link from "next/link";
import { ArrowRight, FileText, Search, ShoppingCart } from "lucide-react";

const STEPS = [
  { icon: Search, title: "Search", text: "Find any medicine by brand, generic name, composition or manufacturer — with instant suggestions." },
  { icon: ShoppingCart, title: "Add to cart", text: "Add packs straight from search or the catalogue. Quantities, discounts and GST update live." },
  { icon: FileText, title: "Place order & track", text: "Place the order in one tap. Merk Medical confirms rates, bills it and you track it live until delivery." },
];

export function HowItWorks() {
  return (
    <section className="relative overflow-hidden bg-navy py-16 text-white lg:py-20">
      <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:48px_48px]" />
      <div className="container-page relative">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.16em] text-medteal uppercase">How it works</p>
          <h2 className="mt-2 text-3xl font-extrabold text-white sm:text-[2rem]">From search to a confirmed, billed order — without a single phone call.</h2>
          <p className="mt-3 text-white/65">
            No more keying medicine names, rates and discounts into billing software one by one.
          </p>
        </div>
        <ol className="mt-10 grid gap-4 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="relative rounded-xl border border-white/10 bg-white/[0.04] p-6">
              <div className="flex items-center justify-between">
                <span className="flex size-11 items-center justify-center rounded-lg bg-medteal text-white">
                  <Icon className="size-5" />
                </span>
                <span className="num font-heading text-4xl font-extrabold text-white/10">0{i + 1}</span>
              </div>
              <h3 className="mt-5 text-lg font-bold text-white">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-white/65">{text}</p>
            </li>
          ))}
        </ol>
        <Link
          href="/medicines"
          className="group mt-10 inline-flex h-12 items-center gap-2 rounded-lg bg-white px-6 text-sm font-semibold text-navy transition-colors hover:bg-mint"
        >
          Start an order <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </section>
  );
}
