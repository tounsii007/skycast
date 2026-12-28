"use client";

import { useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { PrefetchBudget } from "./prefetch-budget";

const budget = new PrefetchBudget();
type Connection = { saveData?: boolean; effectiveType?: string };

/** Wait for sustained intent and share a small budget across sidebar and tabs. */
export function useIntentPrefetch(): (href: string) => void {
  const router = useRouter();
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (pending.current) clearTimeout(pending.current); }, []);
  return useCallback((href: string) => {
    if (pending.current) clearTimeout(pending.current);
    if (process.env.NODE_ENV !== "production") return;
    pending.current = setTimeout(() => {
      pending.current = null;
      const connection = (navigator as Navigator & { connection?: Connection }).connection;
      if (!navigator.onLine || document.visibilityState === "hidden" || connection?.saveData ||
        /^(slow-2g|2g|3g)$/.test(connection?.effectiveType ?? "")) return;
      if (!budget.take(href)) return;
      try { router.prefetch(href); } catch { budget.failed(href); }
    }, 180);
  }, [router]);
}
