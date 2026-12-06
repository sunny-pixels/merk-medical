"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { PublicUser } from "@/types/order";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { cartStore } from "@/lib/stores";

interface SessionValue {
  user: PublicUser | null;
  /** false until /api/me has answered */
  ready: boolean;
  /** Re-read the signed-in user (after sign-in, profile changes…) */
  refresh: () => Promise<PublicUser | null>;
  logout: () => Promise<void>;
  setUser: (u: PublicUser | null) => void;
}

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const r = await api<{ user: PublicUser | null }>("/api/me");
      setUser(r.user);
      return r.user;
    } catch {
      setUser(null);
      return null;
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    let alive = true;
    api<{ user: PublicUser | null }>("/api/me")
      .then((r) => alive && setUser(r.user))
      .catch(() => alive && setUser(null))
      .finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);

  const logout = useCallback(async () => {
    await authClient.signOut().catch(() => undefined);
    cartStore.reset();
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, ready, refresh, logout, setUser }), [user, ready, refresh, logout]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within <SessionProvider>");
  return ctx;
}

/** Where a user should land after signing in. */
export function destinationFor(user: PublicUser, next: string | null): string {
  const safe = next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/login") ? next : null;
  if (user.role === "admin") return safe?.startsWith("/admin") ? safe : "/admin";
  if (!user.profile) return `/onboarding${safe ? `?next=${encodeURIComponent(safe)}` : ""}`;
  return safe && !safe.startsWith("/admin") ? safe : "/medicines";
}
