import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("size-9", className)} aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#102A43" />
      <path d="M10 28V12.5l10 9 10-9V28" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="27" y="5" width="9" height="9" rx="2.5" fill="#13A89E" />
      <path d="M31.5 7.2v4.6M29.2 9.5h4.6" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <Link href="/" className={cn("group flex items-center gap-2.5", className)} aria-label="MERK Medical home">
      <LogoMark className={inverted ? "rounded-[10px] ring-1 ring-white/25" : undefined} />
      <span className="flex flex-col leading-none">
        <span className={cn("font-heading text-[1.05rem] font-extrabold tracking-[0.14em]", inverted ? "text-white" : "text-navy")}>
          MERK
        </span>
        <span className={cn("mt-0.5 text-[0.68rem] font-semibold tracking-[0.22em] uppercase", inverted ? "text-medteal" : "text-medteal-dark")}>
          Medical
        </span>
      </span>
    </Link>
  );
}
