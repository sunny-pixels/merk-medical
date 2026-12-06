"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LayoutDashboard, LogIn, LogOut, Package, Store } from "lucide-react";
import { useSession } from "@/context/SessionContext";
import { cn } from "@/lib/utils";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

export function AccountMenu() {
  const { user, ready, logout } = useSession();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!ready) return <span className="hidden h-10 w-28 animate-pulse rounded-lg bg-muted sm:block" />;

  if (!user) {
    return (
      <Link href="/login" className="flex h-10 items-center gap-2 rounded-lg bg-navy px-4 text-sm font-semibold text-white transition-colors hover:bg-navy-700">
        <LogIn className="size-4" /> <span className="hidden sm:inline">Sign in</span>
      </Link>
    );
  }

  const admin = user.role === "admin";
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex h-10 items-center gap-2 rounded-lg border border-line bg-white pr-2 pl-1.5 text-sm font-medium text-navy shadow-card hover:bg-canvas"
      >
        <span className={cn("flex size-7 items-center justify-center rounded-md text-[11px] font-bold", admin ? "bg-navy text-white" : "bg-mint text-medteal-dark")}>
          {initials(user.name)}
        </span>
        <span className="hidden max-w-36 truncate lg:inline">{user.profile?.shopName ?? user.name}</span>
        <ChevronDown className={cn("size-4 text-subtle transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-line bg-white shadow-pop animate-in fade-in-0 zoom-in-95 duration-100">
          <div className="border-b border-line px-4 py-3">
            <p className="truncate text-sm font-semibold text-navy">{user.name}</p>
            <p className="truncate text-xs text-subtle">{user.email}</p>
          </div>
          <div className="p-1.5">
            <Link
              role="menuitem"
              href={admin ? "/admin" : "/account/orders"}
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-ink hover:bg-canvas"
            >
              {admin ? <LayoutDashboard className="size-4 text-subtle" /> : <Package className="size-4 text-subtle" />}
              {admin ? "Admin panel" : "My orders"}
            </Link>
            {!admin && (
              <Link
                role="menuitem"
                href={user.profile ? "/account/profile" : "/onboarding"}
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-ink hover:bg-canvas"
              >
                <Store className="size-4 text-subtle" /> {user.profile ? "Shop profile" : "Complete shop details"}
              </Link>
            )}
            <button
              role="menuitem"
              type="button"
              onClick={async () => {
                setOpen(false);
                await logout();
                router.push("/");
                router.refresh();
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-ink hover:bg-danger-soft hover:text-danger"
            >
              <LogOut className="size-4 text-subtle" /> Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
