"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { Menu, ShoppingCart } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { MedicineSearch } from "@/components/medicines/MedicineSearch";
import { Logo } from "./Logo";
import { AccountMenu } from "./AccountMenu";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/medicines", label: "Medicines" },
  { href: "/#categories", label: "Categories" },
  { href: "/account/orders", label: "My orders" },
];

export function Navbar() {
  return (
    <Suspense fallback={<NavbarView pathname={null} />}>
      <NavbarWithPath />
    </Suspense>
  );
}

function NavbarWithPath() {
  return <NavbarView pathname={usePathname()} />;
}

/** pathname is null while it streams in on dynamic routes (no active-link state yet). */
function NavbarView({ pathname }: { pathname: string | null }) {
  const router = useRouter();
  const { count, totals, setDrawerOpen, hydrated } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const showSearch = pathname !== "/medicines";

  const isActive = (href: string) => !!pathname && (href === "/" ? pathname === "/" : !href.includes("#") && pathname.startsWith(href));

  return (
    <header data-print="hide" className="sticky top-0 z-40">
      <div className="hidden bg-navy text-[12px] text-white/75 sm:block">
        <div className="container-page flex h-8 items-center justify-between">
          <p>
            <span className="font-semibold text-white">B2B wholesale ordering</span> for pharmacies, medical stores & retailers
          </p>
          <p className="flex items-center gap-4">
            <span>Mon–Sat · 9:00 AM – 8:00 PM</span>
            <span className="rounded bg-white/10 px-1.5 py-px text-[11px] font-medium text-white/90">Demo prototype</span>
          </p>
        </div>
      </div>

      <div className="border-b border-line bg-white/90 backdrop-blur supports-backdrop-filter:bg-white/80">
        <div className="container-page flex h-16 items-center gap-4 lg:gap-8">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="-ml-1 flex size-9 items-center justify-center rounded-lg text-navy hover:bg-muted md:hidden"
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </button>
          <Logo />

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                prefetch={l.href.startsWith("/account") ? false : undefined}
                className={cn(
                  "relative rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive(l.href) ? "text-navy" : "text-subtle hover:text-navy",
                )}
              >
                {l.label}
                {isActive(l.href) && <span className="absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-medteal" />}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex flex-1 items-center justify-end gap-2 sm:gap-3">
            {showSearch && (
              <div className="hidden max-w-md flex-1 lg:block">
                <MedicineSearch variant="nav" placeholder="Search medicines…" shortcut={pathname !== "/"} />
              </div>
            )}

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="group flex h-10 items-center gap-2.5 rounded-lg border border-line bg-white pr-3 pl-2.5 text-sm font-medium text-navy shadow-card transition-colors hover:border-[#cfd8e3] hover:bg-canvas"
              aria-label={`Open cart, ${count} items`}
            >
              <span className="relative">
                <ShoppingCart className="size-5" />
                {count > 0 && (
                  <span
                    key={count}
                    className="num absolute -top-2 -right-2.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-medteal px-1 text-[10px] font-bold text-white ring-2 ring-white animate-in zoom-in-50 duration-200"
                  >
                    {count}
                  </span>
                )}
              </span>
              <span className="num hidden sm:inline">{hydrated && count > 0 ? formatINR(totals.payable) : "Cart"}</span>
            </button>

            <AccountMenu />
          </div>
        </div>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-[85%] bg-white">
          <SheetHeader className="border-b border-line">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <Logo />
          </SheetHeader>
          <div className="px-4">
            <MedicineSearch variant="nav" placeholder="Search medicines…" onSubmit={(q) => {
                setMenuOpen(false);
                router.push(q.trim() ? `/medicines?q=${encodeURIComponent(q.trim())}` : "/medicines");
              }}
            />
          </div>
          <nav className="flex flex-col px-2" aria-label="Mobile">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                prefetch={l.href.startsWith("/account") ? false : undefined}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-3 text-[15px] font-medium",
                  isActive(l.href) ? "bg-mint text-medteal-dark" : "text-ink hover:bg-canvas",
                )}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
    </header>
  );
}
