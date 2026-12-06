"use client";

import { useSession } from "@/context/SessionContext";
import { ShopProfileForm } from "./ShopProfileForm";

export function ProfileView() {
  const { user, ready } = useSession();
  return (
    <div className="container-page max-w-3xl py-10">
      <p className="text-xs font-semibold tracking-[0.16em] text-medteal-dark uppercase">My account</p>
      <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Shop profile</h1>
      {ready && user && (
        <p className="mt-1.5 text-sm text-subtle">
          Signed in as <span className="font-medium text-ink">{user.email}</span>
        </p>
      )}
      <div className="mt-8">{ready ? <ShopProfileForm submitLabel="Save changes" /> : <div className="h-96 animate-pulse rounded-xl bg-white" />}</div>
    </div>
  );
}
