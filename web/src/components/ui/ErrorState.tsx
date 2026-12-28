"use client";

import { CloudOff, RotateCw } from "lucide-react";
import { useT } from "@/lib/i18n";
import { WeatherExample, type ExamplePlace } from "@/components/weather/WeatherExample";

/** Reusable failure card with an optional retry — used wherever a data fetch can
 *  fail, so a hiccup shows a clear, recoverable state instead of a frozen
 *  skeleton. */
export function ErrorState({
  onRetry,
  message,
  className = "",
  examplePlace,
  retrying = false,
  retryInSeconds,
}: {
  onRetry?: () => void;
  message?: string;
  className?: string;
  examplePlace?: ExamplePlace;
  /** Retry läuft gerade — Button deaktiviert + Spinner (Doppelklick-Schutz). */
  retrying?: boolean;
  /** Sekunden bis zum automatischen Retry; wird am Button angezeigt. */
  retryInSeconds?: number;
}) {
  const t = useT();
  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center gap-3 rounded-3xl glass px-5 py-10 text-center ${className}`}
    >
      <div className="grid size-12 place-items-center rounded-2xl bg-rose-500/15 text-rose-700 dark:text-rose-300">
        <CloudOff className="size-6" />
      </div>
      <div className="max-w-xs text-sm text-ink-soft">{message ?? t("error.weather")}</div>
      {examplePlace && <WeatherExample place={examplePlace} onRetry={onRetry} />}
      {onRetry && (
        <button
          onClick={onRetry}
          disabled={retrying}
          aria-busy={retrying}
          className="flex min-h-11 items-center gap-2 rounded-full bg-veil px-4 text-sm font-medium text-ink transition hover:bg-veil-strong active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RotateCw className={`size-4 ${retrying ? "animate-spin" : ""}`} />
          {t("error.retry")}
          {retryInSeconds !== undefined && retryInSeconds > 0 && (
            <span className="tnum text-ink-dim">({Math.ceil(retryInSeconds)}s)</span>
          )}
        </button>
      )}
    </div>
  );
}
