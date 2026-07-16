import "server-only";
// SEO HISTORY STORE (Phase 2/3) — the tables that turn Google's point-in-time data into TRENDS.
// GSC/AdSense only expose snapshots; we snapshot them nightly so the dashboard can compute deltas
// (ranking movers, fastest-growing, revenue over time).
//
// JAVA-ONLY: all reads/writes go through the Java SEO store (/api/v1/seo/*); the Next.js tier holds
// no Postgres connection. The Java side creates the history tables lazily on first upsert, so there
// is nothing to migrate. Every READ is best-effort (null/undefined → empty) so the dashboard renders
// even before the first ingest and when the backend is briefly down.
import * as store from "@/lib/api/seostore";
import { computeMovers, languageOf, type MoversResult, type PagePosition } from "./movers";
import type { SearchRow, SearchDimension, SitemapStatus } from "./gsc-client";
import type { AdsenseRow } from "./adsense-client";

/** No-op retained for the ingest route: the Java store creates its schema lazily on first upsert. */
export function ensureSchema(): Promise<void> {
  return Promise.resolve();
}

// ── Writes (called by the ingest route) ──────────────────────────────────────
export async function upsertSearch(date: string, dim: SearchDimension, rows: SearchRow[]): Promise<number> {
  const j = await store.upsertSearch(date, dim, rows);
  return j?.count ?? 0;
}

export async function upsertSitemaps(date: string, rows: SitemapStatus[]): Promise<number> {
  const j = await store.upsertSitemaps(
    date,
    rows.map((r) => ({ sitemap: r.path, submitted: r.submitted, indexed: r.indexed, warnings: r.warnings, errors: r.errors })),
  );
  return j?.count ?? 0;
}

export async function upsertAdsense(date: string, dim: string, rows: AdsenseRow[]): Promise<number> {
  const j = await store.upsertAdsense(
    date,
    dim,
    rows.map((r) => ({ key: r.key, earnings: r.earnings, pageViews: r.pageViews, clicks: r.clicks })),
  );
  return j?.count ?? 0;
}

// ── Reads (called by the dashboard) — all best-effort ────────────────────────
async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    console.warn("[seo-store] read failed:", e instanceof Error ? e.message : e);
    return fallback;
  }
}

/** Most recent ingested date for a search dimension (YYYY-MM-DD), or null. */
export function latestSearchDate(dim: SearchDimension = "page"): Promise<string | null> {
  return safe(async () => (await store.latestSearchDate(dim)) ?? null, null);
}

/** The ingested date immediately before `before` for a dimension (for delta comparisons). */
export function prevSearchDate(before: string, dim: SearchDimension = "page"): Promise<string | null> {
  return safe(async () => (await store.prevSearchDate(before, dim)) ?? null, null);
}

export interface QueryRow { key: string; clicks: number; impressions: number; ctr: number; position: number; }

/** Top rows of any search dimension by impressions on `date`. */
export function topSearch(dim: SearchDimension, date: string, limit = 25): Promise<QueryRow[]> {
  return safe(async () => (await store.topSearch(dim, date, limit)) ?? [], []);
}

/** Top search queries by impressions on `date`. */
export function topQueries(date: string, limit = 25): Promise<QueryRow[]> {
  return topSearch("query", date, limit);
}

/** All page rows for `date` (for mover/language rollups). */
function pageRows(date: string): Promise<PagePosition[]> {
  return safe(async () => {
    const j = await store.pageRows(date);
    return j ? j.map((p) => ({ page: p.page, impressions: p.impressions, position: p.position })) : [];
  }, []);
}

/** Ranking gains/losses between the latest page snapshot and the previous one. */
export async function rankingMovers(limit = 20): Promise<MoversResult & { curDate: string | null; prevDate: string | null }> {
  const curDate = await latestSearchDate("page");
  if (!curDate) return { gains: [], losses: [], curDate: null, prevDate: null };
  const prevDate = await prevSearchDate(curDate, "page");
  if (!prevDate) return { gains: [], losses: [], curDate, prevDate: null };
  const [cur, prev] = await Promise.all([pageRows(curDate), pageRows(prevDate)]);
  return { ...computeMovers(cur, prev, { limit }), curDate, prevDate };
}

export interface LangPerf { lang: string; clicks: number; impressions: number; avgPosition: number; }

/** Roll page metrics up to language (via URL prefix) for `date`, best language first. */
export async function languagePerformance(date: string, knownLangs: Set<string>): Promise<LangPerf[]> {
  const rows = await safe(async () => {
    const j = await store.pageRows(date);
    return j ? j.map((p) => ({ key: p.page, clicks: p.clicks, impressions: p.impressions, position: p.position })) : [];
  }, [] as Array<{ key: string; clicks: number; impressions: number; position: number }>);

  const acc = new Map<string, { clicks: number; impressions: number; posWeighted: number }>();
  for (const x of rows) {
    const lang = languageOf(x.key, knownLangs);
    const cur = acc.get(lang) ?? { clicks: 0, impressions: 0, posWeighted: 0 };
    const imp = Number(x.impressions);
    cur.clicks += Number(x.clicks);
    cur.impressions += imp;
    cur.posWeighted += x.position * imp; // impression-weighted average position
    acc.set(lang, cur);
  }
  return [...acc.entries()]
    .map(([lang, v]) => ({ lang, clicks: v.clicks, impressions: v.impressions, avgPosition: v.impressions ? v.posWeighted / v.impressions : 0 }))
    .sort((a, b) => b.impressions - a.impressions);
}

/** Parse a submitted sitemap URL → its category key (core, cities, air-quality …), or null. */
export function sitemapCategory(sitemapUrl: string): string | null {
  const m = /\/sitemaps\/(.+)-\d+\.xml$/.exec(sitemapUrl);
  return m ? m[1] : null;
}

export interface CatCoverage { category: string; submitted: number; indexed: number; }

/** Submitted/indexed per sitemap CATEGORY on the latest sitemap-status date. */
export async function categoryCoverage(): Promise<Map<string, CatCoverage>> {
  return safe(async () => {
    const date = (await store.latestSitemapDate()) ?? null;
    if (!date) return new Map<string, CatCoverage>();
    const rows = (await store.sitemapStatus(date)) ?? [];
    const map = new Map<string, CatCoverage>();
    for (const r of rows) {
      const cat = sitemapCategory(r.sitemap);
      if (!cat) continue;
      const cur = map.get(cat) ?? { category: cat, submitted: 0, indexed: 0 };
      cur.submitted += Number(r.submitted);
      cur.indexed += Number(r.indexed);
      map.set(cat, cur);
    }
    return map;
  }, new Map<string, CatCoverage>());
}

export interface RevenueRow { key: string; earnings: number; pageViews: number; clicks: number; }

/** Latest AdSense date across all dims, or null. */
export function latestAdsenseDate(): Promise<string | null> {
  return safe(async () => (await store.latestAdsenseDate()) ?? null, null);
}

/** Top revenue rows for a dimension on `date`. */
export function revenueByDim(dim: string, date: string, limit = 25): Promise<RevenueRow[]> {
  return safe(async () => (await store.revenueByDim(dim, date, limit)) ?? [], []);
}
