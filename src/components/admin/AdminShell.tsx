"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import { ExternalLink, LayoutDashboard, LogOut, Menu, Package, Radio } from "lucide-react";
import { useSession } from "@/context/SessionContext";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Logo } from "@/components/layout/Logo";
import { AdminDataProvider, useAdminData } from "./AdminData";

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <AdminDataProvider>
      <div className="flex min-h-screen bg-canvas">
        <aside data-print="hide" className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-line bg-white lg:block">
          <Suspense fallback={<SidebarContent pathname="" />}>
            <SidebarWithPath />
          </Suspense>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <MobileBar />
          <main className="flex-1">{children}</main>
        </div>
      </div>
    </AdminDataProvider>
  );
}

function SidebarWithPath({ onNavigate }: { onNavigate?: () => void }) {
  return <SidebarContent pathname={usePathname()} onNavigate={onNavigate} />;
}

function SidebarContent({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  const router = useRouter();
  const { user, logout } = useSession();
  const { orders, newIds } = useAdminData();
  const pending = orders.filter((o) => o.status === "placed").length;

  const items = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard, active: pathname === "/admin" },
    { href: "/admin/orders", label: "Orders", icon: Package, active: pathname.startsWith("/admin/orders"), badge: pending },
  ];

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2 border-b border-line px-5">
        <Logo />
        <span className="ml-auto rounded bg-navy px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">Admin</span>
      </div>
      <nav className="flex-1 space-y-1 p-3" aria-label="Admin">
        {items.map(({ href, label, icon: Icon, active, badge }) => (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              active ? "bg-navy text-white" : "text-ink hover:bg-canvas",
            )}
          >
            <Icon className="size-4.5" />
            {label}
            {!!badge && (
              <span
                className={cn(
                  "num relative ml-auto flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold",
                  active ? "bg-white text-navy" : "bg-medteal text-white",
                )}
              >
                {newIds.size > 0 && <span className="absolute inset-0 animate-ping rounded-full bg-medteal/50" />}
                <span className="relative">{badge}</span>
              </span>
            )}
          </Link>
        ))}
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-subtle hover:bg-canvas hover:text-ink"
        >
          <ExternalLink className="size-4.5" /> View storefront
        </Link>
      </nav>
      <LiveIndicator />
      <div className="border-t border-line p-3">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          <span className="flex size-9 items-center justify-center rounded-lg bg-navy text-xs font-bold text-white">MA</span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-navy">{user?.name ?? "Admin"}</p>
            <p className="truncate text-xs text-subtle">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push("/login");
            }}
            className="flex size-8 items-center justify-center rounded-md text-subtle hover:bg-danger-soft hover:text-danger"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function LiveIndicator() {
  const { lastUpdated } = useAdminData();
  return (
    <div className="mx-3 mb-3 flex items-center gap-2 rounded-lg bg-mint px-3 py-2 text-xs text-medteal-dark">
      <Radio className="size-3.5" />
      <span className="font-semibold">Live</span>
      <span className="text-medteal-dark/70">{lastUpdated ? "receiving orders" : "connecting…"}</span>
      <span className="relative ml-auto size-2 rounded-full bg-medteal">
        <span className="absolute inset-0 animate-ping rounded-full bg-medteal" />
      </span>
    </div>
  );
}

function MobileBar() {
  const [open, setOpen] = useState(false);
  const { orders } = useAdminData();
  const pending = orders.filter((o) => o.status === "placed").length;
  return (
    <div data-print="hide" className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-white/95 px-4 backdrop-blur lg:hidden">
      <button type="button" onClick={() => setOpen(true)} className="relative flex size-9 items-center justify-center rounded-lg text-navy hover:bg-muted" aria-label="Open menu">
        <Menu className="size-5" />
        {pending > 0 && <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-medteal ring-2 ring-white" />}
      </button>
      <Logo />
      <span className="ml-auto rounded bg-navy px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">Admin</span>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72 bg-white p-0" showCloseButton={false}>
          <SheetTitle className="sr-only">Admin menu</SheetTitle>
          <SidebarWithPath onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
