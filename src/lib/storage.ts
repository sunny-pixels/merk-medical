/**
 * Small, SSR-safe localStorage helpers plus a persistent store that plugs into
 * React's useSyncExternalStore. Components never touch localStorage directly.
 */

export const STORAGE_KEYS = {
  cart: "merk:cart:v1",
  customer: "merk:customer:v1",
  invoice: "merk:invoice:v1",
} as const;

const isBrowser = () => typeof window !== "undefined" && typeof window.localStorage !== "undefined";

export function readStorage<T>(key: string, fallback: T, validate?: (value: unknown) => value is T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (validate && !validate(parsed)) return fallback;
    return parsed as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota exceeded or private mode — the in-memory state still works.
  }
}

export function removeStorage(key: string): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

export interface PersistentStore<T> {
  get: () => T;
  getServerSnapshot: () => T;
  set: (next: T | ((prev: T) => T)) => void;
  reset: () => void;
  subscribe: (listener: () => void) => () => void;
}

/**
 * A tiny external store backed by localStorage.
 * - Server snapshot is always `initial` (stable reference) → no hydration mismatch.
 * - Snapshot is cached so useSyncExternalStore sees stable references.
 * - Syncs across browser tabs via the `storage` event.
 */
export function createPersistentStore<T>(
  key: string,
  initial: T,
  validate?: (value: unknown) => value is T,
): PersistentStore<T> {
  let cache: T | undefined;
  const listeners = new Set<() => void>();

  const emit = () => listeners.forEach((l) => l());

  const get = () => {
    if (cache === undefined) cache = readStorage(key, initial, validate);
    return cache;
  };

  const set: PersistentStore<T>["set"] = (next) => {
    const value = typeof next === "function" ? (next as (prev: T) => T)(get()) : next;
    cache = value;
    writeStorage(key, value);
    emit();
  };

  const reset = () => {
    cache = initial;
    removeStorage(key);
    emit();
  };

  const onStorage = (event: StorageEvent) => {
    if (event.key !== key) return;
    cache = undefined;
    emit();
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    if (listeners.size === 1 && isBrowser()) window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0 && isBrowser()) window.removeEventListener("storage", onStorage);
    };
  };

  return { get, getServerSnapshot: () => initial, set, reset, subscribe };
}
