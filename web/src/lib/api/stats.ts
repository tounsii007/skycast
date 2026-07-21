import "server-only";
import { INTERNAL_ACCEPT_HEADERS, INTERNAL_API_CONFIGURED, INTERNAL_JSON_HEADERS } from "./internal-auth";
// SERVER-ONLY client for the Java telemetry store (/api/v1/stats/*) — per-endpoint API counters
// (api_stats) + frontend view hits (view_stats). This is the SOLE path: the Next.js tier no longer
// touches Postgres. Writes are buffered flushes (best-effort — a flush failure keeps the buffer for
// the next tick, never throwing into a request); reads back the ops-dashboard rollups. Server-side
// origin only (WEATHERVIO_BACKEND_ORIGIN, e.g. http://api:8080).
const BASE = (process.env.WEATHERVIO_BACKEND_ORIGIN ?? "").trim().replace(/\/+$/, "");
const STATS = BASE && INTERNAL_API_CONFIGURED ? `${BASE}/api/v1/stats` : "";
const TIMEOUT_MS = 8000;

/** POST a flush batch. Returns true on success; false (and never throws) so the caller can retry. */
async function post(path: string, body: unknown): Promise<boolean> {
  if (!STATS) return false;
  try {
    const res = await fetch(`${STATS}${path}`, {
      method: "POST",
      headers: INTERNAL_JSON_HEADERS,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function get<T>(path: string): Promise<T | null> {
  if (!STATS) return null;
  try {
    const res = await fetch(`${STATS}${path}`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: INTERNAL_ACCEPT_HEADERS,
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/** One endpoint+method delta since the last flush (`last` = epoch millis). Counts fit a JS number
 *  because a per-flush delta is always small (accumulated totals stay BIGINT in Postgres). */
export interface ApiDeltaJson { endpoint: string; method: string; calls: number; errs: number; totalMs: number; last: number; }
export interface ViewDeltaJson { view: string; hits: number; last: number; }

export function recordApiStats(rows: ApiDeltaJson[]): Promise<boolean> {
  return post("/api", { rows });
}
export function recordViewStats(rows: ViewDeltaJson[]): Promise<boolean> {
  return post("/view", { rows });
}

// ── Read shapes (mirror the Java StatsDtos; BIGINT counts arrive as decimal strings) ──
export interface EndpointStatJson {
  endpoint: string; method: string; calls: string; errors: string;
  errorRate: number; avgMs: number; firstCalled: string | null; lastCalled: string | null;
}
export interface ApiStatsJson {
  generatedAt: string;
  totals: { calls: string; errors: string; endpoints: number };
  endpoints: EndpointStatJson[];
}
export interface ViewStatJson { view: string; hits: string; share: number; firstSeen: string | null; lastSeen: string | null; }
export interface ViewStatsJson {
  generatedAt: string;
  totals: { hits: string; views: number };
  views: ViewStatJson[];
}

export function getApiStats(): Promise<ApiStatsJson | null> {
  return get<ApiStatsJson>("/api");
}
export function getViewStats(): Promise<ViewStatsJson | null> {
  return get<ViewStatsJson>("/view");
}
