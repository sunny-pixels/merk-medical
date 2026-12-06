"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Store } from "lucide-react";
import { destinationFor, useSession } from "@/context/SessionContext";
import { ShopProfileForm } from "./ShopProfileForm";

export function OnboardingView() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const { user, ready } = useSession();

  if (!ready) return <div className="container-page py-10"><div className="h-96 animate-pulse rounded-xl bg-white" /></div>;

  return (
    <div className="container-page max-w-3xl py-10">
      <div className="flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-mint text-medteal-dark">
          <Store className="size-6" />
        </span>
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-medteal-dark uppercase">One last step</p>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Set up your shop{user?.name ? `, ${user.name.split(" ")[0]}` : ""}</h1>
          <p className="mt-1.5 text-subtle">
            These details appear on every bill Merk Medical issues to you. You can change them anytime from your account.
          </p>
        </div>
      </div>
      <div className="mt-8">
        <ShopProfileForm submitLabel="Save & start ordering" onSaved={(u) => router.replace(destinationFor(u, next ?? "/medicines"))} />
      </div>
    </div>
  );
}
