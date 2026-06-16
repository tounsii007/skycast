"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getAirQuality, getBriefsForCoords, getForecast, type CurrentBrief } from "./open-meteo";
import type { Destination } from "./travel-data";
import type { AirQuality, Forecast } from "./types";

interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

/** Last-known-good forecast surfaced when a refetch fails, so consumers can
 *  render stale data instead of nothing (stale-while-error). */
export interface StaleForecast {
  forecast: Forecast;
  ts: number;
}

export type ForecastResult = AsyncState<Forecast> & {
  retry: () => void;
  /** Cached last-successful forecast for the active coordinate, present only
   *  while `error` is set and a cache entry exists. */
  stale: StaleForecast | null;
};

/** Single localStorage slot holding the most recent successful forecast. */
const LAST_FORECAST_KEY = "skycast.lastForecast";

interface CachedForecast {
  coordKey: string;
  forecast: Forecast;
  ts: number;
}

/** Persist the latest good forecast (client-only, best-effort). Swallows
 *  JSON/quota/serialization errors so a caching hiccup never breaks the fetch. */
function persistForecast(entry: CachedForecast): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LAST_FORECAST_KEY, JSON.stringify(entry));
  } catch {
    /* ignore quota / serialization errors */
  }
}

/** Read the cached forecast, returning it only when it matches `coordKey`
 *  (we never show another city's data). Client-only, best-effort. */
function readCachedForecast(coordKey: string): StaleForecast | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LAST_FORECAST_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedForecast>;
    if (
      parsed.coordKey === coordKey &&
      parsed.forecast &&
      typeof parsed.ts === "number"
    ) {
      return { forecast: parsed.forecast as Forecast, ts: parsed.ts };
    }
  } catch {
    /* ignore corrupt storage */
  }
  return null;
}

export function useForecast(lat: number, lon: number): ForecastResult {
  const [state, setState] = useState<AsyncState<Forecast>>({
    data: null,
    loading: true,
    error: null,
  });
  // Last-known-good forecast for the active coordinate, exposed when the live
  // fetch errors (stale-while-error). Hydrated from localStorage in the effect.
  const [stale, setStale] = useState<StaleForecast | null>(null);
  // Bumped by retry() to re-run the effect for the same coordinates.
  const [nonce, setNonce] = useState(0);
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const lastKey = useRef("");

  useEffect(() => {
    const ctrl = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    getForecast(lat, lon, ctrl.signal)
      .then((data) => {
        lastKey.current = key;
        const ts = Date.now();
        // Cache the fresh forecast and clear any stale fallback — the live
        // data is now authoritative for this coordinate.
        persistForecast({ coordKey: key, forecast: data, ts });
        setStale(null);
        setState({ data, loading: false, error: null });
      })
      .catch((e: unknown) => {
        if (ctrl.signal.aborted) return;
        // On failure, surface the last good forecast for this coordinate (if
        // any) so consumers can show stale data alongside the error/retry.
        setStale(readCachedForecast(key));
        setState({
          data: null,
          loading: false,
          error: e instanceof Error ? e.message : "Failed to load forecast",
        });
      });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, nonce]);

  const retry = useCallback(() => setNonce((n) => n + 1), []);
  return { ...state, retry, stale };
}

export interface DestBrief {
  dest: Destination;
  brief: CurrentBrief;
}

// Fetch current conditions for many destinations in ONE batched request. The
// old implementation did Promise.all(dests.map(getCurrentBrief)) — one request
// PER destination, so a 100+ city category fired 100+ requests at once and hit
// an instant 429. getBriefsForCoords sends the whole coordinate list to the
// /api/briefs route, which calls Open-Meteo once and returns an index-aligned
// array — so the entire list now costs a single round-trip. (best-effort)
export function useDestinationBriefs(dests: Destination[]): {
  data: DestBrief[];
  loading: boolean;
} {
  const [data, setData] = useState<DestBrief[]>([]);
  const [loading, setLoading] = useState(true);
  const key = dests.map((d) => `${d.lat},${d.lon}`).join("|");

  useEffect(() => {
    const ctrl = new AbortController();
    setLoading(true);
    const lats = dests.map((d) => d.lat);
    const lons = dests.map((d) => d.lon);
    getBriefsForCoords(lats, lons, ctrl.signal)
      .then((briefs) => {
        if (ctrl.signal.aborted) return;
        // The brief array is index-aligned with `dests`; pair each back to its
        // destination. A short/over-long array (partial upstream) is tolerated —
        // only positions present in BOTH survive.
        const rows: DestBrief[] = [];
        for (let i = 0; i < dests.length && i < briefs.length; i++) {
          rows.push({ dest: dests[i], brief: briefs[i] });
        }
        setData(rows);
        setLoading(false);
      })
      .catch(() => {
        if (ctrl.signal.aborted) return;
        setData([]);
        setLoading(false);
      });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { data, loading };
}

export function useAirQuality(lat: number, lon: number): AsyncState<AirQuality> {
  const [state, setState] = useState<AsyncState<AirQuality>>({
    data: null,
    loading: true,
    error: null,
  });
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;

  useEffect(() => {
    const ctrl = new AbortController();
    setState((s) => ({ ...s, loading: true, error: null }));
    getAirQuality(lat, lon, ctrl.signal)
      .then((data) => setState({ data, loading: false, error: null }))
      .catch((e: unknown) => {
        if (ctrl.signal.aborted) return;
        setState({
          data: null,
          loading: false,
          error: e instanceof Error ? e.message : "Failed to load air quality",
        });
      });
    return () => ctrl.abort();
  }, [key]);

  return state;
}
