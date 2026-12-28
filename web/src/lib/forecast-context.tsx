"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { useForecast, type StaleForecast, type WeatherErrorKind } from "./hooks";
import { useLocation } from "./location-context";
import { applyWeatherPreview, EMPTY_PREVIEW, type PreviewParams } from "./weather-preview";
import type { Forecast } from "./types";

interface ForecastState {
  forecast: Forecast | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
  /** Last-known-good forecast for the active place, present only while `error`
   *  is set and a cache entry exists — lets consumers render stale data
   *  (clearly marked) instead of only an error card. */
  stale: StaleForecast | null;
}

const Ctx = createContext<ForecastState | null>(null);
const unavailable: ForecastState = {
  forecast: null, loading: false, error: "legacy_forecast_unavailable", stale: null, retry: () => undefined,
};

/** Read the `?wx=…&night=…&temp=…` preview override once, on the client only. */
function readPreview(): PreviewParams {
  if (typeof window === "undefined") return EMPTY_PREVIEW;
  const p = new URLSearchParams(window.location.search);
  return { wx: p.get("wx"), night: p.get("night"), temp: p.get("temp") };
}

export function ForecastProvider({ children, enabled = true, initialForecast }: {
  children: ReactNode; enabled?: boolean; initialForecast?: Forecast;
}) {
  if (!enabled) return <Ctx.Provider value={unavailable}>{children}</Ctx.Provider>;
  return <LegacyForecastProvider initialForecast={initialForecast}>{children}</LegacyForecastProvider>;
}

function LegacyForecastProvider({ children, initialForecast }: { children: ReactNode; initialForecast?: Forecast }) {
  const { place, resolved } = useLocation();
  // Thread the place's IANA zone so a MET Norway fallback reports DST-correct
  // local times (its compact product has no zone; longitude alone misses DST).
  // `initialForecast` (homepage anchor seed) makes useForecast start resolved for that coordinate.
  const state = useForecast(place.latitude, place.longitude, place.timezone, initialForecast);
  // Demo/QA preview override — a no-op unless a `?wx=` param is present, so real
  // forecasts are untouched. Read once; the initial (loading) render is param-
  // independent, so there is no hydration mismatch.
  const [preview] = useState<PreviewParams>(readPreview);
  const forecast = useMemo(
    () => applyWeatherPreview(state.data, preview),
    [state.data, preview],
  );

  // Apply the same preview override to the stale fallback so a marked-stale
  // render stays visually consistent with a live one.
  const stale = useMemo<StaleForecast | null>(
    () =>
      state.stale
        ? { forecast: applyWeatherPreview(state.stale.forecast, preview)!, ts: state.stale.ts }
        : null,
    [state.stale, preview],
  );

  // Until a REAL place is resolved (saved place / IP / device GPS), keep the whole app
  // in a LOADING state — never expose the San-Francisco DEFAULT_PLACE's forecast. Without
  // this, SF's weather (a cached, fast fetch) briefly renders the hero as "San Francisco,
  // California" before the detected city lands. Consumers already skeleton on `loading`.
  // With a server seed for the current (anchor) coordinate, expose it immediately instead of the
  // loading gate — the hero SSRs real content. Once the visitor's real place resolves, `resolved`
  // is true and the normal path takes over (a fresh fetch for their coordinate).
  const seeded =
    !resolved &&
    initialForecast != null &&
    Math.abs(place.latitude - initialForecast.latitude) < 1e-4 &&
    Math.abs(place.longitude - initialForecast.longitude) < 1e-4;
  // Keep the current place's forecast visible during a background refetch.
  // When the place changes, useForecast waits for matching data.
  const busy = state.loading && forecast == null;
  const gated = resolved
    ? { forecast, loading: busy, error: state.error, stale, retryAt: state.retryAt, errorKind: state.errorKind }
    : seeded
      ? { forecast, loading: busy, error: null, stale: null, retryAt: undefined, errorKind: undefined }
      : { forecast: null, loading: true, error: null, stale: null, retryAt: undefined, errorKind: undefined };

  return (
    <Ctx.Provider value={{ ...gated, retry: state.retry }}>
      {children}
    </Ctx.Provider>
  );
}

export function useForecastData(): ForecastState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useForecastData must be used within ForecastProvider");
  return ctx;
}

/** Non-throwing read for components that only DECORATE with the forecast (e.g. the UV reading in
 *  ViewMyPlace) and must keep rendering where no provider sits above them. */
export function useForecastDataOptional(): ForecastState | null {
  return useContext(Ctx);
}

/**
 * Overrides the forecast context for its subtree to render a stale (last-known-
 * good) forecast as the active data while the live fetch is errored. Child
 * cards therefore show the cached forecast instead of their own error/skeleton
 * states. The original `error`/`retry`/`stale` are preserved so the consumer
 * (DashboardGate) can still surface a stale marker and a retry affordance.
 *
 * `stale` here is non-null — DashboardGate only mounts this on the
 * error-with-cache path.
 */
export function StaleForecastProvider({
  stale,
  retry,
  retryAt,
  errorKind,
  children,
}: {
  stale: StaleForecast;
  retry: () => void;
  retryAt?: number;
  errorKind?: WeatherErrorKind;
  children: ReactNode;
}) {
  // `error` is intentionally null for children so they render the stale
  // forecast normally; the real error stays available to the gate (which reads
  // the outer context) to drive the stale marker + retry affordance.
  const value = useMemo<ForecastState>(
    () => ({ forecast: stale.forecast, loading: false, error: null, retry, stale, retryAt, errorKind }),
    [stale, retry, retryAt, errorKind],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
