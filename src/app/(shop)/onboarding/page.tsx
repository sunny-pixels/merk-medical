import type { Metadata } from "next";
import { Suspense } from "react";
import { OnboardingView } from "@/components/account/OnboardingView";

export const metadata: Metadata = { title: "Set up your shop" };

export default function OnboardingPage() {
  return (
    <Suspense fallback={null}>
      <OnboardingView />
    </Suspense>
  );
}
