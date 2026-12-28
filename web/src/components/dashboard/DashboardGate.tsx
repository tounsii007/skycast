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
  const { error, retry, stale, loading, retryAt, errorKind } = useForecastData();
  const retryInSeconds = useRetryCountdown(error ? retryAt : undefined);
  const t = useT();
  // A manual retry flips the fetch back to loading with the error cleared, so
  // `retrying` mainly covers the brief overlap; the countdown is the visible
  // signal that an auto-retry is already scheduled (no dead retry button).
  const retrying = loading && error != null;

  if (error && stale) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StaleBadge ts={stale.ts} />
          <button
            onClick={retry}
            disabled={retrying}
            aria-busy={retrying}
            className="flex items-center gap-2 rounded-2xl glass px-4 py-2 text-sm font-medium text-ink transition hover:bg-veil active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RotateCw className={`size-4 ${retrying ? "animate-spin" : ""}`} />
            {t("error.retry")}
            {retryInSeconds !== undefined && (
              <span className="tnum text-ink-dim">({retryInSeconds}s)</span>
            )}
          </button>
        </div>
        <StaleForecastProvider stale={stale} retry={retry} retryAt={retryAt} errorKind={errorKind}>
          {children}
        </StaleForecastProvider>
      </div>
    );
  }

  // No cached forecast to fall back on: show a COMPACT, recoverable error card — never a
  // 60vh black void. A transient upstream hiccup (e.g. an Open-Meteo 429) then reads as a
  // small "couldn't load, retry" chip, and the page's SSR content below stays visible,
  // instead of a huge empty gap that reads as a broken page.
  if (error) return <ErrorState onRetry={retry} retrying={retrying} retryInSeconds={retryInSeconds} className="min-h-[220px]" />;
  return <>{children}</>;
}
