"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";

/**
 * Fetch JSON and keep it fresh by polling. Pauses while the tab is hidden and
 * refetches immediately when it becomes visible again.
 */
export function usePoll<T>(url: string | null, intervalMs = 2500) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);
  const urlRef = useRef(url);

  const refresh = useCallback(async () => {
    const target = urlRef.current;
    if (!target) return;
    try {
      const next = await api<T>(target);
      if (urlRef.current === target) {
        setData(next);
        setError(null);
      }
    } catch (e) {
      if (urlRef.current === target) setError(e as Error);
    } finally {
      if (urlRef.current === target) setLoading(false);
    }
  }, []);

  useEffect(() => {
    urlRef.current = url;
    if (!url) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const start = () => {
      clearInterval(timer);
      timer = setInterval(() => document.visibilityState === "visible" && void refresh(), intervalMs);
    };
    const onVisible = () => document.visibilityState === "visible" && void refresh();
    void refresh();
    start();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, [url, intervalMs, refresh]);

  return { data, error, loading, refresh, setData };
}
