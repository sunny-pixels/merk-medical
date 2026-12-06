"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { destinationFor, useSession } from "@/context/SessionContext";

/** Landing spot after Google sign-in: routes admins, new customers and returning customers. */
export function ContinueAfterSignIn() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const { refresh } = useSession();

  useEffect(() => {
    let alive = true;
    void refresh().then((u) => {
      if (!alive) return;
      router.replace(u ? destinationFor(u, next) : "/login?error=signin");
    });
    return () => {
      alive = false;
    };
  }, [refresh, router, next]);

  return (
    <div className="flex min-h-screen items-center justify-center gap-3 bg-canvas text-sm text-subtle">
      <Loader2 className="size-5 animate-spin" /> Signing you in…
    </div>
  );
}
