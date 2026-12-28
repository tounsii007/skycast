"use client";

import type { ReactNode } from "react";
import { RotateCw } from "lucide-react";
import { StaleForecastProvider, useForecastData } from "@/lib/forecast-context";
import { useRetryCountdown } from "@/lib/hooks";
import { ErrorState } from "@/components/ui/ErrorState";
import { StaleBadge } from "@/components/ui/StaleBadge";
import { useT } from "@/lib/i18n";

/** When the core forecast fails, show one clear, recoverable error for the whole
 *  dashboard instead of a screen of cards stuck on their loading skeletons.
 *
 *  Stale-while-error: if the fetch failed BUT we still hold a last-known-good
 *  forecast for this place, render the full dashboard from that cached data
 *  (clearly marked stale, with a retry) rather than wiping it out — so a
 *  no-network / 429 session keeps an offline story instead of only retry cards. */
export function DashboardGate({ children }: { children: ReactNode }) {
  const { error, retry, stale } = useForecastData();
  const t = useT();

  if (error && stale) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StaleBadge ts={stale.ts} />
          <button
            onClick={retry}
            className="flex items-center gap-2 rounded-2xl glass px-4 py-2 text-sm font-medium text-ink transition hover:bg-veil active:scale-95"
          >
            <RotateCw className="size-4" />
            {t("error.retry")}
          </button>
        </div>
        <StaleForecastProvider stale={stale} retry={retry}>
          {children}
        </StaleForecastProvider>
      </div>
    );
  }

  // No cached forecast to fall back on: show a COMPACT, recoverable error card — never a
  // 60vh black void. A transient upstream hiccup (e.g. an Open-Meteo 429) then reads as a
  // small "couldn't load, retry" chip, and the page's SSR content below stays visible,
  // instead of a huge empty gap that reads as a broken page.
  if (error) return <ErrorState onRetry={retry} className="min-h-[220px]" />;
  return <>{children}</>;
}
