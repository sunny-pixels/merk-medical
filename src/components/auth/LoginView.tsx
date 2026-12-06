"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Loader2, LockKeyhole, UserPlus } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { destinationFor, useSession } from "@/context/SessionContext";
import { Logo } from "@/components/layout/Logo";
import { cn } from "@/lib/utils";

type Mode = "signin" | "signup";

const ERRORS: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "Incorrect email or password.",
  USER_ALREADY_EXISTS: "An account with this email already exists — sign in instead.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "An account with this email already exists — sign in instead.",
  PASSWORD_TOO_SHORT: "Password must be at least 8 characters.",
  INVALID_EMAIL: "Enter a valid email address.",
};
const friendly = (e: { code?: string; message?: string } | null | undefined) =>
  (e?.code && ERRORS[e.code]) || e?.message || "Something went wrong. Please try again.";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

export function LoginView({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");
  const { refresh } = useSession();
  const [mode, setMode] = useState<Mode>(params.get("mode") === "signup" ? "signup" : "signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState<"email" | "google" | null>(null);
  const [error, setError] = useState<string | null>(
    params.get("error") ? "Sign-in was cancelled or failed. Please try again." : null,
  );

  const finish = async () => {
    const u = await refresh();
    if (!u) {
      setError("Signed in, but your session could not be loaded. Please refresh.");
      setBusy(null);
      return;
    }
    toast.success(mode === "signup" ? `Welcome, ${u.name}!` : `Signed in as ${u.name}`);
    router.replace(destinationFor(u, next));
    router.refresh();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (mode === "signup") {
      if (name.trim().length < 2) return setError("Enter your name.");
      if (password.length < 8) return setError("Password must be at least 8 characters.");
      if (password !== confirm) return setError("Passwords don’t match.");
    }
    setBusy("email");
    const { error: err } =
      mode === "signup"
        ? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password })
        : await authClient.signIn.email({ email: email.trim(), password });
    if (err) {
      setError(friendly(err));
      setBusy(null);
      return;
    }
    await finish();
  };

  const google = async () => {
    setError(null);
    setBusy("google");
    const target = `/auth/continue${next ? `?next=${encodeURIComponent(next)}` : ""}`;
    const { error: err } = await authClient.signIn.social({
      provider: "google",
      callbackURL: target,
      errorCallbackURL: "/login?error=google",
    });
    if (err) {
      setError(friendly(err));
      setBusy(null);
    }
  };

  const input =
    "h-11 w-full rounded-lg border border-input bg-white px-3 text-sm outline-none transition-[border-color,box-shadow] focus:border-medteal focus:ring-4 focus:ring-medteal/12";

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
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
            {["Live order tracking — Placed to Delivered", "Prices confirmed by Merk Medical before billing", "Merk Medical Agency bill with every delivery"].map((t) => (
              <li key={t} className="flex items-center gap-2.5 text-white/85">
                <CheckCircle2 className="size-4 text-medteal" /> {t}
              </li>
            ))}
          </ul>
        </div>
      </aside>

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
          <h2 className="text-3xl font-extrabold">{mode === "signin" ? "Welcome back" : "Create your account"}</h2>
          <p className="mt-1.5 text-subtle">
            {mode === "signin" ? "Sign in to place and track your orders." : "Register your medical store to start ordering."}
          </p>

          <div className="mt-6 grid grid-cols-2 rounded-lg border border-line bg-white p-1 shadow-card" role="tablist">
            {(["signin", "signup"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => {
                  setMode(m);
                  setError(null);
                }}
                className={cn("h-9 rounded-md text-sm font-semibold transition-colors", mode === m ? "bg-navy text-white" : "text-subtle hover:text-ink")}
              >
                {m === "signin" ? "Sign in" : "Create account"}
              </button>
            ))}
          </div>

          {googleEnabled && (
            <>
              <button
                type="button"
                onClick={google}
                disabled={!!busy}
                className="mt-6 flex h-11 w-full items-center justify-center gap-3 rounded-lg border border-line bg-white text-sm font-semibold text-ink shadow-card transition-colors hover:bg-canvas disabled:opacity-60"
              >
                {busy === "google" ? <Loader2 className="size-5 animate-spin" /> : <GoogleIcon />} Continue with Google
              </button>
              <div className="my-6 flex items-center gap-3 text-xs text-subtle">
                <span className="h-px flex-1 bg-line" /> or with email <span className="h-px flex-1 bg-line" />
              </div>
            </>
          )}

          <form onSubmit={submit} className={cn("space-y-4", !googleEnabled && "mt-6")} noValidate>
            {mode === "signup" && (
              <div>
                <label htmlFor="name" className="mb-1.5 block text-[13px] font-medium text-ink">
                  Your name
                </label>
                <input id="name" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} className={input} placeholder="e.g. Rakesh Patel" />
              </div>
            )}
            <div>
              <label htmlFor="email" className="mb-1.5 block text-[13px] font-medium text-ink">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete={mode === "signin" ? "username" : "email"}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={input}
                placeholder="you@shop.com"
              />
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-[13px] font-medium text-ink">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPw ? "text" : "password"}
                  autoComplete={mode === "signin" ? "current-password" : "new-password"}
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={cn(input, "pr-11")}
                  placeholder={mode === "signup" ? "At least 8 characters" : undefined}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-subtle hover:bg-muted"
                  aria-label={showPw ? "Hide password" : "Show password"}
                >
                  {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>
            {mode === "signup" && (
              <div>
                <label htmlFor="confirm" className="mb-1.5 block text-[13px] font-medium text-ink">
                  Confirm password
                </label>
                <input
                  id="confirm"
                  type={showPw ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className={input}
                />
              </div>
            )}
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
              {busy === "email" ? (
                <Loader2 className="size-4 animate-spin" />
              ) : mode === "signin" ? (
                <LockKeyhole className="size-4" />
              ) : (
                <UserPlus className="size-4" />
              )}
              {mode === "signin" ? "Sign in" : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-subtle">
            {mode === "signin" ? "New to Merk Medical? " : "Already have an account? "}
            <button
              type="button"
              onClick={() => {
                setMode(mode === "signin" ? "signup" : "signin");
                setError(null);
              }}
              className="font-semibold text-brand hover:underline"
            >
              {mode === "signin" ? "Create an account" : "Sign in"}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
