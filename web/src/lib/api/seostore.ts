import "server-only";
import { INTERNAL_ACCEPT_HEADERS, INTERNAL_API_CONFIGURED, INTERNAL_JSON_HEADERS } from "./internal-auth";
// SERVER-ONLY client for the Java SEO-history store (/api/v1/seo/*). The SOLE path for the nightly
// GSC/AdSense ingest + the ops-dashboard trend reads; lib/seo/seo-store calls these and nothing
// else — no node-postgres fallback. A null/undefined return signals a backend hiccup and the reads
// degrade to empty. Server-side origin only.
const BASE = (process.env.WEATHERVIO_BACKEND_ORIGIN ?? "").trim().replace(/\/+$/, "");
const SEO = BASE && INTERNAL_API_CONFIGURED ? `${BASE}/api/v1/seo` : "";
const TIMEOUT_MS = 8000;

async function get<T>(path: string): Promise<T | null> {
  if (!SEO) return null;
  try {
    const res = await fetch(`${SEO}${path}`, { signal: AbortSignal.timeout(TIMEOUT_MS), headers: INTERNAL_ACCEPT_HEADERS });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

async function post(path: string, body: unknown): Promise<{ count: number } | null> {
  if (!SEO) return null;
  try {
    const res = await fetch(`${SEO}${path}`, {
      method: "POST",
      headers: INTERNAL_JSON_HEADERS,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return null;
    return (await res.json()) as { count: number };
  } catch {
    return null;
  }
}

export interface SearchRowJson { key: string; clicks: number; impressions: number; ctr: number; position: number; }
export interface SitemapStatusJson { sitemap: string; submitted: number; indexed: number; warnings: number; errors: number; }
export interface AdsenseRowJson { key: string; earnings: number; pageViews: number; clicks: number; }
export interface PagePositionJson { page: string; clicks: number; impressions: number; position: number; }

// ── Writes ──
export function upsertSearch(date: string, dim: string, rows: SearchRowJson[]): Promise<{ count: number } | null> {
  return post("/search", { date, dim, rows });
}
export function upsertSitemaps(date: string, rows: SitemapStatusJson[]): Promise<{ count: number } | null> {
  return post("/sitemaps", { date, rows });
}
export function upsertAdsense(date: string, dim: string, rows: AdsenseRowJson[]): Promise<{ count: number } | null> {
  return post("/adsense", { date, dim, rows });
}

// ── Reads ──
export async function latestSearchDate(dim: string): Promise<string | null | undefined> {
  const r = await get<{ date: string | null }>(`/search/latest-date?dim=${encodeURIComponent(dim)}`);
  return r ? r.date : undefined; // undefined = backend unavailable (fall back); null = no data
}
export async function prevSearchDate(before: string, dim: string): Promise<string | null | undefined> {
  const r = await get<{ date: string | null }>(`/search/prev-date?before=${encodeURIComponent(before)}&dim=${encodeURIComponent(dim)}`);
  return r ? r.date : undefined;
}
export function topSearch(dim: string, date: string, limit: number): Promise<SearchRowJson[] | null> {
  return get<SearchRowJson[]>(`/search/top?dim=${encodeURIComponent(dim)}&date=${encodeURIComponent(date)}&limit=${limit}`);
}
export function pageRows(date: string): Promise<PagePositionJson[] | null> {
  return get<PagePositionJson[]>(`/search/pages?date=${encodeURIComponent(date)}`);
}
export async function latestSitemapDate(): Promise<string | null | undefined> {
  const r = await get<{ date: string | null }>(`/sitemap/latest-date`);
  return r ? r.date : undefined;
}
export function sitemapStatus(date: string): Promise<SitemapStatusJson[] | null> {
  return get<SitemapStatusJson[]>(`/sitemap/status?date=${encodeURIComponent(date)}`);
}
export async function latestAdsenseDate(): Promise<string | null | undefined> {
  const r = await get<{ date: string | null }>(`/adsense/latest-date`);
  return r ? r.date : undefined;
}
export function revenueByDim(dim: string, date: string, limit: number): Promise<AdsenseRowJson[] | null> {
  return get<AdsenseRowJson[]>(`/adsense/revenue?dim=${encodeURIComponent(dim)}&date=${encodeURIComponent(date)}&limit=${limit}`);
}
