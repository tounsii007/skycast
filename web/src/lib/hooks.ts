"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getAirQuality, getBriefsForCoords, getForecast, type CurrentBrief } from "./open-meteo";
import { getHistory, type History } from "./history";
import { getFlugwetter, type Flugwetter } from "./flugwetter";
import { getSevere, type Severe } from "./severe";
import { type Climate } from "./climate";
import { getLongrange, type Longrange } from "./longrange";
import { isLastKnownGoodTimestamp, lkgGet, lkgSet } from "./lkg";
import { useLocationGate } from "./location-gate";
import { useLegacyWeatherRequests } from "./legacy-weather-requests";
import { safeTimeZone } from "./intl-cache";
import { DEFAULT_WEATHER_RETRY_MS, exampleForecast, WeatherRateLimitError } from "./example-weather";
import type { Destination } from "./travel-data";
import type { AirQuality, Forecast } from "./types";

interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

/* ------------------------- Keyed in-memory TTL cache ----------------------- */

// A tiny per-coordinate, in-memory cache shared by useForecast / useAirQuality /
// useDestinationBriefs. Revisiting a city (or just remounting a card) within the
// TTL reuses the last result instead of re-hitting /api/* — the same data the
// same-origin route would 60s-cache anyway, but without even a round-trip. It's
// module-level (survives unmount/remount) and process-local (cleared on reload),
// so it never serves another session's data. Namespaced by data kind so a
// forecast key can't collide with an air-quality key for the same coordinate.

/** ~60s freshness window — matches the same-origin routes' s-maxage. */
const MEM_TTL_MS = 60_000;
const MAX_MEMORY_ENTRIES = 96;

interface MemEntry<T> {
  data: T;
  ts: number;
}

const memCache = new Map<string, MemEntry<unknown>>();

/** Read a still-fresh entry for `key` and evict expired entries on read. */
function memGet<T>(key: string): T | null {
  const hit = memCache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.ts > MEM_TTL_MS) {
    memCache.delete(key);
    return null;
  }
  return hit.data as T;
}

/** Store/refresh the entry for `key` with the current timestamp. */
function memSet<T>(key: string, data: T): void {
  memCache.delete(key);
  if (memCache.size >= MAX_MEMORY_ENTRIES) {
    const oldest = memCache.keys().next().value;
    if (oldest !== undefined) memCache.delete(oldest);
  }
  memCache.set(key, { data, ts: Date.now() });
}

// Last-known-good (stale-while-error) persistence lives in ./lkg so the inline-fetch
// views (Outlook, Pro) can reuse the exact same store + 24h TTL the aggregate hooks use.

/** Last-known-good forecast surfaced when a refetch fails, so consumers can
 *  render stale data instead of nothing (stale-while-error). */
export interface StaleForecast {
  forecast: Forecast;
  ts: number;
}

export type WeatherErrorKind = "rate_limited" | "timeout" | "upstream";

export type ForecastResult = AsyncState<Forecast> & {
  retry: () => void;
  /** Epoch ms of the scheduled auto-retry while `error` is set, if any. */
  retryAt?: number;
  errorKind?: WeatherErrorKind;
  /** Cached last-successful forecast for the active coordinate, present only
   *  while `error` is set and a cache entry exists. */
  stale: StaleForecast | null;
};

export type AirQualityResult = AsyncState<AirQuality> & {
  retry: () => void;
  /** Cached last-successful air quality for the active coordinate, present only
   *  while `error` is set and a cache entry exists (stale-while-error). */
  stale: StaleAir | null;
};

/** Single localStorage slot holding the most recent successful forecast. */
const LAST_FORECAST_KEY = "weathervio.lastForecast";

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

function rememberForecast(memKey: string, coordKey: string, forecast: Forecast): void {
  if (forecast.example || forecast.provenance?.status === "stale") return;
  memSet(memKey, forecast);
  const checkedAt = Date.parse(forecast.provenance?.checkedAt ?? "");
  persistForecast({ coordKey, forecast, ts: Number.isFinite(checkedAt) ? checkedAt : Date.now() });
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
      parsed.forecast && !parsed.forecast.example &&
      Number.isFinite(parsed.forecast.current?.temperature) &&
      Array.isArray(parsed.forecast.hourly) &&
      Array.isArray(parsed.forecast.daily) &&
      isLastKnownGoodTimestamp(parsed.ts)
    ) {
      return { forecast: parsed.forecast, ts: parsed.ts };
    }
  } catch {
    /* ignore corrupt storage */
  }
  return null;
}

/** Last-known-good air quality surfaced when a refetch fails (stale-while-error,
 *  mirrors StaleForecast). */
export interface StaleAir {
  air: AirQuality;
  ts: number;
}

/** Single localStorage slot holding the most recent successful air quality. */
const LAST_AIR_KEY = "weathervio.lastAir";

interface CachedAir {
  coordKey: string;
  air: AirQuality;
  ts: number;
}

/** Persist the latest good air quality (client-only, best-effort). */
function persistAir(entry: CachedAir): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LAST_AIR_KEY, JSON.stringify(entry));
  } catch {
    /* ignore quota / serialization errors */
  }
}

/** Read the cached air quality, returning it only when it matches `coordKey`. */
function readCachedAir(coordKey: string): StaleAir | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LAST_AIR_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedAir>;
    if (parsed.coordKey === coordKey && parsed.air && Number.isFinite(parsed.air.aqi) &&
        parsed.air.pollen && isLastKnownGoodTimestamp(parsed.ts)) {
      return { air: parsed.air, ts: parsed.ts };
    }
  } catch {
    /* ignore corrupt storage */
  }
  return null;
}

/**
 * Warm the shared forecast cache for a coordinate WITHOUT rendering a hook, so a
 * caller (LocationProvider's atomic geo-resolve) can have the forecast ready BEFORE
 * it reveals a place. useForecast for that place then resolves from the in-memory
 * cache on its first tick instead of a fresh network round-trip, so the hero's
 * temperature appears together with the new city name (no anchor-temperature flash
 * under the newly-revealed city). Uses the SAME memKey + persistence as useForecast's
 * success path, so a subsequent hook read is a pure cache hit. Best-effort: returns
 * the forecast, or null if the fetch fails / is aborted.
 */
export async function primeForecast(
  lat: number,
  lon: number,
  tz?: string,
  signal?: AbortSignal,
): Promise<Forecast | null> {
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const zone = safeTimeZone(tz);
  const memKey = `forecast:${key}:${zone ?? ""}`;
  const cached = memGet<Forecast>(memKey);
  if (cached) return cached;
  try {
    const data = await getForecast(lat, lon, signal, zone);
    rememberForecast(memKey, key, data);
    return data;
  } catch {
    return null;
  }
}

function useRetryAt(retryAt: number | undefined, retry: () => void) {
  useEffect(() => {
    if (retryAt === undefined) return;
    const delay = Math.min(2_147_483_647, Math.max(0, retryAt - Date.now()));
    const timer = setTimeout(retry, delay);
    return () => clearTimeout(timer);
  }, [retry, retryAt]);
}

/** Seconds until the scheduled auto-retry, ticking once per second so error
 *  cards can show a live countdown instead of a static (or missing) one.
 *  Undefined when no retry is scheduled or it has already fired. */
export function useRetryCountdown(retryAt: number | undefined): number | undefined {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (retryAt === undefined) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [retryAt]);
  if (retryAt === undefined) return undefined;
  const seconds = Math.ceil((retryAt - now) / 1000);
  return seconds > 0 ? seconds : undefined;
}

export function useForecast(lat: number, lon: number, tz?: string, initial?: Forecast): ForecastResult {
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const zone = safeTimeZone(tz);
  const memKey = `forecast:${key}:${zone ?? ""}`;
  // A server-provided seed for THIS coordinate (the homepage anchor) → start resolved, so the hero
  // paints server-side instead of skeletoning until the client fetch returns. The initializer runs
  // identically on server + first client render, so there is no hydration mismatch.
  const seedMatches = initial != null && !initial.example && initial.provenance?.status !== "stale" &&
    (!zone || initial.timezone === zone) && `${initial.latitude.toFixed(3)},${initial.longitude.toFixed(3)}` === key;
  const [state, setState] = useState<AsyncState<Forecast> & { key: string; stale: StaleForecast | null; retryAt?: number; errorKind?: WeatherErrorKind }>({
    key: memKey, data: seedMatches ? initial : null, loading: !seedMatches, error: null, stale: null,
  });
  // Bumped by retry() to re-run the effect for the same coordinates.
  const [nonce, setNonce] = useState(0);

  const deferred = useLocationGate(lat, lon);
  useEffect(() => {
    // Wait for the real location — never fetch for the placeholder (see useLocationGate).
    if (deferred) return;
    const ctrl = new AbortController();
    queueMicrotask(() => {
    if (ctrl.signal.aborted) return;
    // Prime the shared TTL cache from the SSR seed so the anchor is not re-fetched on the client
    // (the initial state already holds it; this just lets the cache short-circuit the network).
    if (seedMatches && !memGet<Forecast>(memKey)) memSet(memKey, initial!);
    // Reuse a still-fresh in-memory result for this coordinate (revisit/remount)
    // instead of re-hitting /api/forecast. retry() evicts first (below), so a
    // user-driven retry always refetches.
    const cached = memGet<Forecast>(memKey);
    if (cached) {
      setState({ key: memKey, data: cached, loading: false, error: null, stale: null });
      return;
    }
    setState((s) => ({ key: memKey, data: s.key === memKey ? s.data : null, loading: true, error: null, stale: null }));
    getForecast(lat, lon, ctrl.signal, zone)
      .then((data) => {
        if (ctrl.signal.aborted) return;
        if (data.provenance?.status === "stale") {
          if (data.provenance.rateLimitedForMs !== undefined) {
            throw new WeatherRateLimitError("rate_limited", data.provenance.rateLimitedForMs);
          }
          const stale = { forecast: data, ts: Date.parse(data.provenance.checkedAt) };
          const retryAt = Date.now() + DEFAULT_WEATHER_RETRY_MS;
          setState(previous => previous.key === memKey && previous.data?.example
            ? { ...previous, loading: false, retryAt }
            : { key: memKey, data: null, loading: false, error: "upstream_unavailable", stale, retryAt, errorKind: "upstream" as const });
          return;
        }
        rememberForecast(memKey, key, data);
        setState({ key: memKey, data, loading: false, error: null, stale: null });
      })
      .catch((e: unknown) => {
        if (ctrl.signal.aborted) return;
        const now = Date.now();
        const limited = e instanceof WeatherRateLimitError;
        const sample = limited ? exampleForecast(lat, lon, zone, now) : null;
        const retryAt = now + Math.max(15_000, limited ? e.retryAfterMs : DEFAULT_WEATHER_RETRY_MS);
        const message = e instanceof Error ? e.message : "Failed to load forecast";
        const errorKind: WeatherErrorKind = limited
          ? "rate_limited"
          : /timeout|timed out|abort/i.test(message) ? "timeout" : "upstream";
        // Auto-retry auch im normalen Fehlerpfad (nicht nur Example/Rate-Limit):
        // retryAt respektiert 429/Circuit über WeatherRateLimitError.retryAfterMs
        // bzw. DEFAULT_WEATHER_RETRY_MS als Backoff-Boden.
        const fallback = {
          key: memKey,
          data: null,
          loading: false,
          error: message,
          stale: readCachedForecast(key),
          retryAt,
          errorKind,
        };
        setState(previous => {
          const example = sample ?? (previous.key === memKey && previous.data?.example ? previous.data : null);
          return example ? { key: memKey, data: example, loading: false, error: null, stale: null, retryAt } : fallback;
        });
      });
    });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deferred, memKey, nonce]);

  const retry = useCallback(() => {
    // Drop any cached entry so the re-run fetches fresh data, not the stale hit.
    memCache.delete(memKey);
    setNonce((n) => n + 1);
  }, [memKey]);
  useRetryAt(state.key === memKey ? state.retryAt : undefined, retry);
  if (state.key !== memKey) return { data: null, loading: true, error: null, retry, stale: null };
  return { data: state.data, loading: state.loading, error: state.error, retry, stale: state.stale, retryAt: state.retryAt, errorKind: state.errorKind };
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
  rateLimited: boolean;
} {
  const enabled = useLegacyWeatherRequests();
  const [batch, setBatch] = useState<{ key: string; briefs: CurrentBrief[]; retryAt?: number } | null>(null);
  const [nonce, setNonce] = useState(0);
  const key = enabled ? dests.map((d) => `${d.lat},${d.lon}`).join("|") : "";
  const memKey = `briefs:${key}`;
  const retry = useCallback(() => setNonce(n => n + 1), []);
  const retryAt = batch?.key === key ? batch.retryAt : undefined;
  useRetryAt(retryAt, retry);

  useEffect(() => {
    if (!key) return;
    const ctrl = new AbortController();
    queueMicrotask(() => {
      if (ctrl.signal.aborted) return;
      const cached = memGet<CurrentBrief[]>(memKey);
      if (cached) {
        setBatch({ key, briefs: cached });
        return;
      }
      const lats = dests.map(d => d.lat);
      const lons = dests.map(d => d.lon);
      getBriefsForCoords(lats, lons, ctrl.signal)
        .then(briefs => {
          if (ctrl.signal.aborted) return;
          memSet(memKey, briefs);
          setBatch({ key, briefs });
        })
        .catch((error: unknown) => {
          if (ctrl.signal.aborted) return;
          const limited = error instanceof WeatherRateLimitError;
          const nextRetry = Date.now() + Math.max(15_000, limited ? error.retryAfterMs : DEFAULT_WEATHER_RETRY_MS);
          setBatch(previous => ({ key, briefs: [],
            retryAt: limited || (previous?.key === key && previous.retryAt !== undefined) ? nextRetry : undefined }));
        });
    });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, nonce]);

  const data = useMemo(() => {
    const rows: DestBrief[] = [];
    if (key && batch?.key === key) {
      for (let i = 0; i < dests.length && i < batch.briefs.length; i++) {
        rows.push({ dest: dests[i], brief: batch.briefs[i] });
      }
    }
    return rows;
  }, [batch, dests, key]);
  return { data, loading: Boolean(key) && batch?.key !== key, rateLimited: retryAt !== undefined };
}

export type HistoryResult = AsyncState<History> & { retry: () => void };

/**
 * Load the weather HISTORY (last `days`, clamped 14–30) for a coordinate — the
 * "Rückblick" view's data. Mirrors useForecast/useAirQuality: a per-(coord+days)
 * in-memory TTL cache so a remount or a place revisit reuses the last result, an
 * AbortController that cancels in-flight work on change/unmount, and a retry()
 * that evicts the cache then refetches. History has no second provider, so a
 * throttled upstream surfaces as an error the view renders as a recoverable card
 * (no stale-while-error layer — daily aggregates don't move within a session).
 */
export function useHistory(lat: number, lon: number, days = 30): HistoryResult {
  const [state, setState] = useState<AsyncState<History>>({
    data: null,
    loading: true,
    error: null,
  });
  const [nonce, setNonce] = useState(0);
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const memKey = `history:${key}:${days}`;

  const deferred = useLocationGate(lat, lon);
  useEffect(() => {
    // Wait for the real location — never fetch for the placeholder (see useLocationGate).
    if (deferred) return;
    const ctrl = new AbortController();
    queueMicrotask(() => {
    if (ctrl.signal.aborted) return;
    const cached = memGet<History>(memKey);
    if (cached) {
      setState({ data: cached, loading: false, error: null });
      return;
    }
    setState((s) => ({ ...s, loading: true, error: null }));
    getHistory(lat, lon, days, ctrl.signal)
      .then((data) => {
        if (ctrl.signal.aborted) return;
        memSet(memKey, data);
        setState({ data, loading: false, error: null });
      })
      .catch((e: unknown) => {
        if (ctrl.signal.aborted) return;
        setState({
          data: null,
          loading: false,
          error: e instanceof Error ? e.message : "Failed to load history",
        });
      });
    });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deferred, memKey, nonce]);

  const retry = useCallback(() => {
    memCache.delete(memKey);
    setNonce((n) => n + 1);
  }, [memKey]);
  return { ...state, retry };
}

export type FlugwetterResult = AsyncState<Flugwetter> & { retry: () => void; staleTs: number | null };

/**
 * Load the Flugwetter (aviation) brief for a coordinate. Mirrors useHistory: a
 * per-coord in-memory TTL cache (namespaced `flugwetter:`), an AbortController
 * that cancels in-flight work on change/unmount, and a retry() that evicts then
 * refetches. The pressure-level payload is heavy, so the cache spares the upstream
 * on remounts/revisits; a throttled upstream surfaces as a recoverable error the
 * view renders as a retry card (the route's proxyJsonResilient also stale-serves).
 */
export function useFlugwetter(lat: number, lon: number): FlugwetterResult {
  const [state, setState] = useState<AsyncState<Flugwetter>>({
    data: null,
    loading: true,
    error: null,
  });
  const [staleTs, setStaleTs] = useState<number | null>(null);
  const [nonce, setNonce] = useState(0);
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const memKey = `flugwetter:${key}`;

  const deferred = useLocationGate(lat, lon);
  useEffect(() => {
    // Wait for the real location — never fetch for the placeholder (see useLocationGate).
    if (deferred) return;
    const ctrl = new AbortController();
    queueMicrotask(() => {
    if (ctrl.signal.aborted) return;
    const cached = memGet<Flugwetter>(memKey);
    if (cached) {
      setStaleTs(null);
      setState({ data: cached, loading: false, error: null });
      return;
    }
    setState((s) => ({ ...s, loading: true, error: null }));
    getFlugwetter(lat, lon, ctrl.signal)
      .then((data) => {
        if (ctrl.signal.aborted) return;
        memSet(memKey, data);
        lkgSet(memKey, data);
        setStaleTs(null);
        setState({ data, loading: false, error: null });
      })
      .catch((e: unknown) => {
        if (ctrl.signal.aborted) return;
        const lkg = lkgGet<Flugwetter>(memKey);
        if (lkg) {
          setStaleTs(lkg.ts);
          setState({ data: lkg.data, loading: false, error: null });
          return;
        }
        setStaleTs(null);
        setState({
          data: null,
          loading: false,
          error: e instanceof Error ? e.message : "Failed to load aviation data",
        });
      });
    });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deferred, memKey, nonce]);

  const retry = useCallback(() => {
    memCache.delete(memKey);
    setNonce((n) => n + 1);
  }, [memKey]);
  return { ...state, retry, staleTs };
}

export type SevereResult = AsyncState<Severe> & { retry: () => void; staleTs: number | null; retryAt?: number };

/** Load the Unwetter-Zentrale (severe) brief for a coordinate. Mirrors
 *  useFlugwetter: per-coord TTL cache (namespaced `severe:`), AbortController,
 *  retry. The minutely_15 + pressure-level payload is heavy; a throttle surfaces
 *  as a recoverable error (the route's proxyJsonResilient also stale-serves). */
export function useSevere(lat: number, lon: number): SevereResult {
  const [state, setState] = useState<AsyncState<Severe>>({ data: null, loading: true, error: null });
  const [staleTs, setStaleTs] = useState<number | null>(null);
  const [retryAt, setRetryAt] = useState<number | undefined>(undefined);
  const [nonce, setNonce] = useState(0);
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const memKey = `severe:${key}`;

  const deferred = useLocationGate(lat, lon);
  useEffect(() => {
    // Wait for the real location — never fetch for the placeholder (see useLocationGate).
    if (deferred) return;
    const ctrl = new AbortController();
    queueMicrotask(() => {
    if (ctrl.signal.aborted) return;
    const cached = memGet<Severe>(memKey);
    if (cached) {
      setStaleTs(null);
      setState({ data: cached, loading: false, error: null });
      return;
    }
    setState((s) => ({ ...s, loading: true, error: null }));
    getSevere(lat, lon, ctrl.signal)
      .then((data) => {
        if (ctrl.signal.aborted) return;
        setRetryAt(undefined); 
        if (data.provenance?.status === "stale") {
          setStaleTs(Date.parse(data.provenance.checkedAt));
          setState({ data, loading: false, error: null });
          return;
        }
        memSet(memKey, data);
        lkgSet(memKey, data);
        setStaleTs(null);
        setState({ data, loading: false, error: null });
      })
      .catch((e: unknown) => {
        if (ctrl.signal.aborted) return;
        const lkg = lkgGet<Severe>(memKey);
        if (lkg) {
          setStaleTs(lkg.ts);
          setState({ data: lkg.data, loading: false, error: null });
          return;
        }
        setStaleTs(null);
        // Auto-Retry wie useForecast; 429-Wartezeit respektieren.
        setRetryAt(Date.now() + Math.max(15_000, e instanceof WeatherRateLimitError ? e.retryAfterMs : DEFAULT_WEATHER_RETRY_MS));
        setState({ data: null, loading: false, error: e instanceof Error ? e.message : "Failed to load severe weather" });
      });
    });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deferred, memKey, nonce]);

  const retry = useCallback(() => {
    memCache.delete(memKey);
    setRetryAt(undefined);
    setNonce((n) => n + 1);
  }, [memKey]);
  useRetryAt(retryAt, retry);
  return { ...state, retry, staleTs, retryAt };
}

export type ClimateResult = AsyncState<Climate> & {
  retry: () => void;
  refresh: () => void;
  staleTs: number | null;
  /** True while the phase-2 warming-trend pull is still loading (the core brief is
   *  already shown). Lets the view show a small loader in the trend card only. */
  trendPending: boolean;
};

/** Load the Historische Wetterdaten (climate) brief for a coordinate + reference
 *  year. Per-(coord+year) TTL cache (namespaced `climate:`), AbortController,
 *  retry. The multi-decade ERA5 pulls are heavy; the route hard-caches (24 h) and
 *  stale-serves, and the trend pull degrades to null on a throttle. */
export function useClimate(lat: number, lon: number, refYear: number): ClimateResult {
  const [state, setState] = useState<AsyncState<Climate>>({ data: null, loading: true, error: null });
  const [staleTs, setStaleTs] = useState<number | null>(null);
  const [trendPending, setTrendPending] = useState(false);
  const [nonce, setNonce] = useState(0);
  // Set by refresh() — the next fetch appends &refresh=1 so the server recomputes
  // the brief (fresh `computedAt`) instead of serving its warm cache. Consumed once.
  const forceRef = useRef(false);
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const memKey = `climate:${key}:${refYear}`;

  const deferred = useLocationGate(lat, lon);
  useEffect(() => {
    // Wait for the real location — never fetch for the placeholder (see useLocationGate).
    if (deferred) return;
    const ctrl = new AbortController();
    queueMicrotask(() => {
    if (ctrl.signal.aborted) return;
    const force = forceRef.current;
    forceRef.current = false;
    if (!force) {
      const cached = memGet<Climate>(memKey);
      if (cached) {
        setStaleTs(null);
        setTrendPending(false);
        setState({ data: cached, loading: false, error: null });
        return;
      }
    }
    // No in-memory hit. If a last-known-good snapshot exists for this exact
    // coord+year, show it IMMEDIATELY (stale-while-revalidate) so a returning
    // visitor never waits behind the multi-second ERA5 skeleton — then refresh in
    // the background. A genuine first-ever visit (or an explicit refresh) still
    // shows the loader.
    const lkgWarm = !force ? lkgGet<Climate>(memKey) : null;
    if (lkgWarm) {
      setStaleTs(lkgWarm.ts);
      setState({ data: lkgWarm.data, loading: false, error: null });
    } else {
      setState((s) => ({ ...s, loading: true, error: null }));
    }
    const q = `lat=${lat}&lon=${lon}${force ? "&refresh=1" : ""}`;
    // TWO-PHASE load. Phase 1: the CORE brief (normals + reference year, no trend) —
    // it skips the slow 1960→ archive pull, so the view opens ~2× faster. Phase 2 then
    // fetches ONLY the warming trend and merges it in, so the trend chart fills after.
    fetch(`/api/climate-brief?${q}&year=${refYear}&part=core`, { signal: ctrl.signal })
      .then((r) => (r.ok ? (r.json() as Promise<Climate>) : Promise.reject(new Error(`climate_${r.status}`))))
      .then((core) => {
        if (ctrl.signal.aborted) return;
        setStaleTs(null);
        // Preserve an already-shown trend (from LKG) so it doesn't flash out while the
        // fresh one loads.
        setState((s) => ({ data: s.data?.trend ? { ...core, trend: s.data.trend } : core, loading: false, error: null }));
        setTrendPending(true);
        // Phase 2 — the slow trend (year-independent). On success merge + cache the
        // FULL brief; on failure keep the core brief (trend chart shows N/A).
        fetch(`/api/climate-brief?${q}&part=trend`, { signal: ctrl.signal })
          .then((r) => (r.ok ? (r.json() as Promise<{ trend: Climate["trend"] }>) : Promise.reject(new Error("trend"))))
          .then((tb) => {
            if (ctrl.signal.aborted) return;
            setState((s) => {
              if (!s.data) return s;
              const merged = { ...s.data, trend: tb.trend };
              memSet(memKey, merged);
              lkgSet(memKey, merged);
              return { data: merged, loading: false, error: null };
            });
            setTrendPending(false);
          })
          .catch(() => {
            if (ctrl.signal.aborted) return;
            setState((s) => {
              if (s.data) { memSet(memKey, s.data); lkgSet(memKey, s.data); }
              return s;
            });
            setTrendPending(false);
          });
      })
      .catch((e: unknown) => {
        if (ctrl.signal.aborted) return;
        const lkg = lkgGet<Climate>(memKey);
        if (lkg) {
          setStaleTs(lkg.ts);
          setTrendPending(false);
          setState({ data: lkg.data, loading: false, error: null });
          return;
        }
        setStaleTs(null);
        setTrendPending(false);
        setState({ data: null, loading: false, error: e instanceof Error ? e.message : "Failed to load climate data" });
      });
    });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deferred, memKey, nonce]);

  const retry = useCallback(() => {
    memCache.delete(memKey);
    setNonce((n) => n + 1);
  }, [memKey]);
  const refresh = useCallback(() => {
    forceRef.current = true;
    memCache.delete(memKey);
    setNonce((n) => n + 1);
  }, [memKey]);
  return { ...state, retry, refresh, staleTs, trendPending };
}

export type LongrangeResult = AsyncState<Longrange> & { retry: () => void; staleTs: number | null };

/** Load the Langfristige Prognosen (long-range) brief for a coordinate. Per-coord
 *  TTL cache (namespaced `longrange:`), AbortController, retry. The deterministic
 *  16-day spine is required; the ensemble pull degrades to an empty cone. */
export function useLongrange(lat: number, lon: number): LongrangeResult {
  const [state, setState] = useState<AsyncState<Longrange>>({ data: null, loading: true, error: null });
  const [staleTs, setStaleTs] = useState<number | null>(null);
  const [nonce, setNonce] = useState(0);
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const memKey = `longrange:${key}`;

  const deferred = useLocationGate(lat, lon);
  useEffect(() => {
    // Wait for the real location — never fetch for the placeholder (see useLocationGate).
    if (deferred) return;
    const ctrl = new AbortController();
    queueMicrotask(() => {
    if (ctrl.signal.aborted) return;
    const cached = memGet<Longrange>(memKey);
    if (cached) {
      setStaleTs(null);
      setState({ data: cached, loading: false, error: null });
      return;
    }
    setState((s) => ({ ...s, loading: true, error: null }));
    getLongrange(lat, lon, ctrl.signal)
      .then((data) => {
        if (ctrl.signal.aborted) return;
        memSet(memKey, data);
        lkgSet(memKey, data);
        setStaleTs(null);
        setState({ data, loading: false, error: null });
      })
      .catch((e: unknown) => {
        if (ctrl.signal.aborted) return;
        const lkg = lkgGet<Longrange>(memKey);
        if (lkg) {
          setStaleTs(lkg.ts);
          setState({ data: lkg.data, loading: false, error: null });
          return;
        }
        setStaleTs(null);
        setState({ data: null, loading: false, error: e instanceof Error ? e.message : "Failed to load long-range data" });
      });
    });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deferred, memKey, nonce]);

  const retry = useCallback(() => {
    memCache.delete(memKey);
    setNonce((n) => n + 1);
  }, [memKey]);
  return { ...state, retry, staleTs };
}

export function useAirQuality(lat: number, lon: number): AirQualityResult {
  const enabled = useLegacyWeatherRequests();
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`;
  const memKey = `air:${key}`;
  const [state, setState] = useState<AsyncState<AirQuality> & { key: string; stale: StaleAir | null }>({
    key,
    data: null,
    loading: true,
    error: null,
    stale: null,
  });
  // Bumped by retry() to re-run the effect for the same coordinates.
  const [nonce, setNonce] = useState(0);

  const deferred = useLocationGate(lat, lon);
  useEffect(() => {
    // Wait for the real location — never fetch for the placeholder (see useLocationGate).
    if (deferred) return;
    if (!enabled) return;
    const ctrl = new AbortController();
    queueMicrotask(() => {
    if (ctrl.signal.aborted) return;
    // Reuse a still-fresh in-memory result for this coordinate (revisit/remount)
    // instead of re-hitting /api/air. retry() evicts first, so it always refetches.
    const cached = memGet<AirQuality>(memKey);
    if (cached) {
      setState({ key, data: cached, loading: false, error: null, stale: null });
      return;
    }
    setState((s) => ({ key, data: s.key === key ? s.data : null, loading: true, error: null, stale: null }));
    getAirQuality(lat, lon, ctrl.signal)
      .then((data) => {
        if (ctrl.signal.aborted) return;
        if (data.availability?.aqi === false && data.availability.pollen === false) {
          throw new Error("air_data_unavailable");
        }
        if (data.provenance?.status === "stale") {
          setState({ key, data: null, loading: false, error: "air_data_stale",
            stale: { air: data, ts: Date.parse(data.provenance.checkedAt) } });
          return;
        }
        // Cache the fresh value (in-memory TTL + localStorage last-known-good)
        // and clear any stale fallback.
        memSet(memKey, data);
        const checkedAt = Date.parse(data.provenance?.checkedAt ?? "");
        persistAir({ coordKey: key, air: data, ts: Number.isFinite(checkedAt) ? checkedAt : Date.now() });
        setState({ key, data, loading: false, error: null, stale: null });
      })
      .catch((e: unknown) => {
        if (ctrl.signal.aborted) return;
        // On failure, surface the last good air quality for this coordinate (if
        // any) so the card can show stale data alongside an error/retry.
        setState({
          key,
          data: null,
          loading: false,
          error: e instanceof Error ? e.message : "Failed to load air quality",
          stale: readCachedAir(key),
        });
      });
    });
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deferred, enabled, key, nonce]);

  const retry = useCallback(() => {
    if (!enabled) return;
    memCache.delete(memKey);
    setNonce((n) => n + 1);
  }, [enabled, memKey]);
  if (!enabled) return { data: null, loading: false, error: "air_data_unavailable", retry, stale: null };
  if (state.key !== key) return { data: null, loading: true, error: null, retry, stale: null };
  return { data: state.data, loading: state.loading, error: state.error, retry, stale: state.stale };
}
