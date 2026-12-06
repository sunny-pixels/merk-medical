import type { Metadata } from "next";
import { Suspense } from "react";
import { ContinueAfterSignIn } from "@/components/auth/ContinueAfterSignIn";

export const metadata: Metadata = { title: "Signing in…" };

export default function ContinuePage() {
  return (
    <Suspense fallback={null}>
      <ContinueAfterSignIn />
    </Suspense>
  );
}
