"use client";

import { useSyncExternalStore } from "react";
import type { PersistentStore } from "@/lib/storage";

export function useStore<T>(store: PersistentStore<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, store.getServerSnapshot);
}

const noopSubscribe = () => () => {};

/** false during SSR / hydration, true once running in the browser. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}
