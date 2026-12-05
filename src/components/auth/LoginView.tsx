"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, LockKeyhole, ShieldCheck, Store } from "lucide-react";
import type { PublicUser } from "@/types/order";
import { DEMO_ACCOUNTS } from "@/data/demo-accounts";
import { useSession } from "@/context/SessionContext";
import { Logo } from "@/components/layout/Logo";
import { cn } from "@/lib/utils";

export function LoginView() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");
  const { login } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const go = (u: PublicUser) => {
    const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : null;
    const dest = u.role === "admin" ? (safeNext?.startsWith("/admin") ? safeNext : "/admin") : safeNext && !safeNext.startsWith("/admin") ? safeNext : "/medicines";
    toast.success(`Signed in as ${u.name}`);
    router.replace(dest);
    router.refresh();
  };

  const signIn = async (e: string, p: string, key: string) => {
    setBusy(key);
    setError(null);
    try {
      go(await login(e, p));
    } catch (err) {
      setError((err as Error).message);
      setBusy(null);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-navy p-12 text-white lg:flex lg:flex-col">
        <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:48px_48px]" />
        <div className="relative">
          <Logo inverted />
        </div>
        <div className="relative mt-auto max-w-md">
          <h1 className="text-4xl leading-tight font-extrabold text-white">Order in minutes. Billed by Merk Medical.</h1>
          <p className="mt-4 text-white/65">
            Retailers place orders from the catalogue and track them live. The Merk Medical desk reviews, confirms and bills every order.
          </p>
          <ul className="mt-8 space-y-3 text-sm">
            {["Live order tracking — Placed to Delivered", "Prices confirmed by Merk Medical before billing", "Professional Merk Medical Agency bill on every order"].map(
              (t) => (
                <li key={t} className="flex items-center gap-2.5 text-white/85">
                  <CheckCircle2 className="size-4 text-medteal" /> {t}
                </li>
              ),
            )}
          </ul>
        </div>
        <p className="relative mt-12 text-xs text-white/40">Demo prototype · sample accounts only</p>
      </aside>

      {/* Form */}
      <main className="flex flex-col bg-canvas px-5 py-8 sm:px-10">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <Logo />
          </div>
          <Link href="/" className="ml-auto flex items-center gap-1.5 text-sm font-medium text-subtle hover:text-ink">
            <ArrowLeft className="size-4" /> Back to store
          </Link>
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-10">
          <h2 className="text-3xl font-extrabold">Sign in</h2>
          <p className="mt-1.5 text-subtle">Pick a demo account for one-click access, or sign in with email.</p>

          <div className="mt-7 space-y-2.5">
            {DEMO_ACCOUNTS.map((a) => {
              const admin = a.role === "admin";
              return (
                <button
                  key={a.email}
                  type="button"
                  disabled={!!busy}
                  onClick={() => signIn(a.email, a.password, a.email)}
                  className={cn(
                    "group flex w-full items-center gap-3.5 rounded-xl border bg-white p-3.5 text-left shadow-card transition-all hover:-translate-y-px hover:shadow-lift disabled:opacity-60",
                    admin ? "border-navy/25" : "border-line hover:border-[#cfd8e3]",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-11 shrink-0 items-center justify-center rounded-lg",
                      admin ? "bg-navy text-white" : "bg-mint text-medteal-dark",
                    )}
                  >
                    {admin ? <ShieldCheck className="size-5" /> : <Store className="size-5" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate font-heading font-bold text-navy">{a.name}</span>
                      <span
                        className={cn(
                          "rounded px-1.5 py-px text-[10px] font-bold tracking-wide uppercase",
                          admin ? "bg-navy text-white" : "bg-brand-soft text-brand",
                        )}
                      >
                        {admin ? "Admin" : "Customer"}
                      </span>
                    </span>
                    <span className="block truncate text-xs text-subtle">{a.subtitle}</span>
                    <span className="num mt-0.5 block truncate text-[11px] text-subtle/80">
                      {a.email} · {a.password}
                    </span>
                  </span>
                  {busy === a.email ? (
                    <Loader2 className="size-4 animate-spin text-subtle" />
                  ) : (
                    <ArrowRight className="size-4 text-subtle transition-transform group-hover:translate-x-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="my-7 flex items-center gap-3 text-xs text-subtle">
            <span className="h-px flex-1 bg-line" /> or sign in with email <span className="h-px flex-1 bg-line" />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void signIn(email, password, "form");
            }}
            className="space-y-4"
          >
            <div>
              <label htmlFor="email" className="mb-1.5 block text-[13px] font-medium text-ink">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full rounded-lg border border-input bg-white px-3 text-sm outline-none focus:border-medteal focus:ring-4 focus:ring-medteal/12"
                placeholder="you@shop.com"
              />
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-[13px] font-medium text-ink">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 w-full rounded-lg border border-input bg-white px-3 text-sm outline-none focus:border-medteal focus:ring-4 focus:ring-medteal/12"
              />
            </div>
            {error && (
              <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm font-medium text-danger">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={!!busy}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-navy text-sm font-semibold text-white hover:bg-navy-700 disabled:opacity-60"
            >
              {busy === "form" ? <Loader2 className="size-4 animate-spin" /> : <LockKeyhole className="size-4" />} Sign in
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
