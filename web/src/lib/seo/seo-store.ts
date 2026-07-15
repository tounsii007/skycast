import "server-only";
// SEO HISTORY STORE (Phase 2/3) — the Postgres tables that turn Google's point-in-time
// data into TRENDS. GSC/AdSense only expose snapshots; we snapshot them nightly here so
// the dashboard can compute deltas (ranking movers, fastest-growing, revenue over time).
//
// Additive + lazy: ensureSchema() creates the tables on demand; every READ is best-effort
// (try/catch → empty) so the dashboard renders even before the first ingest and when the
// place store is down. Nothing here runs unless the ingest route or dashboard calls it.
import { query } from "../db/pool";
import * as store from "@/lib/api/seostore";
import { computeMovers, languageOf, type MoversResult, type PagePosition } from "./movers";
import type { SearchRow, SearchDimension, SitemapStatus } from "./gsc-client";
import type { AdsenseRow } from "./adsense-client";

let schemaReady: Promise<void> | null = null;

/** Create the history tables if absent (idempotent, cached per process). */
export function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      await query(`CREATE TABLE IF NOT EXISTS seo_gsc_search (
        date DATE NOT NULL,
        dim  TEXT NOT NULL,
        key  TEXT NOT NULL,
        clicks INT NOT NULL DEFAULT 0,
        impressions INT NOT NULL DEFAULT 0,
        ctr DOUBLE PRECISION NOT NULL DEFAULT 0,
        position DOUBLE PRECISION NOT NULL DEFAULT 0,
        PRIMARY KEY (date, dim, key)
      )`);
      await query(`CREATE INDEX IF NOT EXISTS seo_gsc_search_dim_date ON seo_gsc_search (dim, date)`);
      await query(`CREATE TABLE IF NOT EXISTS seo_sitemap_status (
        date DATE NOT NULL,
        sitemap TEXT NOT NULL,
        submitted BIGINT NOT NULL DEFAULT 0,
        indexed BIGINT NOT NULL DEFAULT 0,
        warnings INT NOT NULL DEFAULT 0,
        errors INT NOT NULL DEFAULT 0,
        PRIMARY KEY (date, sitemap)
      )`);
      await query(`CREATE TABLE IF NOT EXISTS seo_adsense (
        date DATE NOT NULL,
        dim  TEXT NOT NULL,
        key  TEXT NOT NULL,
        earnings NUMERIC(12,2) NOT NULL DEFAULT 0,
        page_views BIGINT NOT NULL DEFAULT 0,
        clicks BIGINT NOT NULL DEFAULT 0,
        PRIMARY KEY (date, dim, key)
      )`);
    })().catch((e) => {
      schemaReady = null; // a failed create is not cached
      throw e;
    });
  }
  return schemaReady;
}

/** Insert rows in parameterized chunks with upsert-on-conflict. `cols[0..n]` are column
 *  names; `conflict` the PK columns; `toValues` maps each row to a value tuple. */
async function bulkUpsert<T>(
  table: string,
  cols: string[],
  conflict: string[],
  rows: T[],
  toValues: (r: T) => unknown[],
): Promise<number> {
  if (!rows.length) return 0;
  const CHUNK = 500;
  const updateCols = cols.filter((c) => !conflict.includes(c));
  let n = 0;
  for (let i = 0; i < rows.length; i += CHUNK) {
    const slice = rows.slice(i, i + CHUNK);
    const params: unknown[] = [];
    const tuples = slice.map((r) => {
      const vals = toValues(r);
      const ph = vals.map((_, k) => `$${params.length + k + 1}`);
      params.push(...vals);
      return `(${ph.join(",")})`;
    });
    const setClause = updateCols.map((c) => `${c} = EXCLUDED.${c}`).join(", ");
    await query(
      `INSERT INTO ${table} (${cols.join(",")}) VALUES ${tuples.join(",")}
       ON CONFLICT (${conflict.join(",")}) DO UPDATE SET ${setClause}`,
      params,
    );
    n += slice.length;
  }
  return n;
}

// ── Writes (called by the ingest route) ──────────────────────────────────────
export async function upsertSearch(date: string, dim: SearchDimension, rows: SearchRow[]): Promise<number> {
  if (store.seoStoreApiConfigured()) {
    const j = await store.upsertSearch(date, dim, rows);
    if (j) return j.count;
  }
  return bulkUpsert(
    "seo_gsc_search",
    ["date", "dim", "key", "clicks", "impressions", "ctr", "position"],
    ["date", "dim", "key"],
    rows,
    (r) => [date, dim, r.key, r.clicks, r.impressions, r.ctr, r.position],
  );
}

export async function upsertSitemaps(date: string, rows: SitemapStatus[]): Promise<number> {
  if (store.seoStoreApiConfigured()) {
    const j = await store.upsertSitemaps(date, rows.map((r) => ({ sitemap: r.path, submitted: r.submitted, indexed: r.indexed, warnings: r.warnings, errors: r.errors })));
    if (j) return j.count;
  }
  return bulkUpsert(
    "seo_sitemap_status",
    ["date", "sitemap", "submitted", "indexed", "warnings", "errors"],
    ["date", "sitemap"],
    rows,
    (r) => [date, r.path, r.submitted, r.indexed, r.warnings, r.errors],
  );
}

export async function upsertAdsense(date: string, dim: string, rows: AdsenseRow[]): Promise<number> {
  if (store.seoStoreApiConfigured()) {
    const j = await store.upsertAdsense(date, dim, rows.map((r) => ({ key: r.key, earnings: r.earnings, pageViews: r.pageViews, clicks: r.clicks })));
    if (j) return j.count;
  }
  return bulkUpsert(
    "seo_adsense",
    ["date", "dim", "key", "earnings", "page_views", "clicks"],
    ["date", "dim", "key"],
    rows,
    (r) => [date, dim, r.key, r.earnings, r.pageViews, r.clicks],
  );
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
  return safe(async () => {
    if (store.seoStoreApiConfigured()) {
      const j = await store.latestSearchDate(dim);
      if (j !== undefined) return j; // undefined = backend unavailable → fall back
    }
    const r = await query<{ d: string }>(
      `SELECT to_char(max(date),'YYYY-MM-DD') AS d FROM seo_gsc_search WHERE dim = $1`,
      [dim],
    );
    return r[0]?.d ?? null;
  }, null);
}

/** The ingested date immediately before `before` for a dimension (for delta comparisons). */
export function prevSearchDate(before: string, dim: SearchDimension = "page"): Promise<string | null> {
  return safe(async () => {
    if (store.seoStoreApiConfigured()) {
      const j = await store.prevSearchDate(before, dim);
      if (j !== undefined) return j;
    }
    const r = await query<{ d: string }>(
      `SELECT to_char(max(date),'YYYY-MM-DD') AS d FROM seo_gsc_search WHERE dim = $1 AND date < $2`,
      [dim, before],
    );
    return r[0]?.d ?? null;
  }, null);
}

export interface QueryRow { key: string; clicks: number; impressions: number; ctr: number; position: number; }

/** Top rows of any search dimension by impressions on `date`. */
export function topSearch(dim: SearchDimension, date: string, limit = 25): Promise<QueryRow[]> {
  return safe(async () => {
    if (store.seoStoreApiConfigured()) {
      const j = await store.topSearch(dim, date, limit);
      if (j) return j; // SearchRowJson ≡ QueryRow
    }
    const r = await query<{ key: string; clicks: string; impressions: string; ctr: number; position: number }>(
      `SELECT key, clicks, impressions, ctr, position FROM seo_gsc_search
        WHERE dim = $1 AND date = $2 ORDER BY impressions DESC LIMIT $3`,
      [dim, date, limit],
    );
    return r.map((x) => ({ key: x.key, clicks: Number(x.clicks), impressions: Number(x.impressions), ctr: x.ctr, position: x.position }));
  }, []);
}

/** Top search queries by impressions on `date`. */
export function topQueries(date: string, limit = 25): Promise<QueryRow[]> {
  return topSearch("query", date, limit);
}

/** All page rows for `date` (for mover/language rollups). */
function pageRows(date: string): Promise<PagePosition[]> {
  return safe(async () => {
    if (store.seoStoreApiConfigured()) {
      const j = await store.pageRows(date);
      if (j) return j; // PagePositionJson (page, clicks, impressions, position) ⊇ PagePosition
    }
    const r = await query<{ key: string; impressions: string; position: number }>(
      `SELECT key, impressions, position FROM seo_gsc_search WHERE dim = 'page' AND date = $1`,
      [date],
    );
    return r.map((x) => ({ page: x.key, impressions: Number(x.impressions), position: x.position }));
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
    if (store.seoStoreApiConfigured()) {
      const j = await store.pageRows(date);
      if (j) return j.map((p) => ({ key: p.page, clicks: p.clicks, impressions: p.impressions, position: p.position }));
    }
    const r = await query<{ key: string; clicks: string; impressions: string; position: number }>(
      `SELECT key, clicks, impressions, position FROM seo_gsc_search WHERE dim = 'page' AND date = $1`,
      [date],
    );
    return r;
  }, [] as Array<{ key: string; clicks: number | string; impressions: number | string; position: number }>);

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
    const configured = store.seoStoreApiConfigured();
    const jDate = configured ? await store.latestSitemapDate() : undefined;
    const date = jDate !== undefined
      ? jDate
      : (await query<{ d: string }>(`SELECT to_char(max(date),'YYYY-MM-DD') AS d FROM seo_sitemap_status`))[0]?.d ?? null;
    if (!date) return new Map<string, CatCoverage>();
    const jRows = configured ? await store.sitemapStatus(date) : null;
    const rows: Array<{ sitemap: string; submitted: number | string; indexed: number | string }> = jRows
      ?? (await query<{ sitemap: string; submitted: string; indexed: string }>(
        `SELECT sitemap, submitted, indexed FROM seo_sitemap_status WHERE date = $1`, [date]));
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
  return safe(async () => {
    if (store.seoStoreApiConfigured()) {
      const j = await store.latestAdsenseDate();
      if (j !== undefined) return j;
    }
    const r = await query<{ d: string }>(`SELECT to_char(max(date),'YYYY-MM-DD') AS d FROM seo_adsense`);
    return r[0]?.d ?? null;
  }, null);
}

/** Top revenue rows for a dimension on `date`. */
export function revenueByDim(dim: string, date: string, limit = 25): Promise<RevenueRow[]> {
  return safe(async () => {
    if (store.seoStoreApiConfigured()) {
      const j = await store.revenueByDim(dim, date, limit);
      if (j) return j; // AdsenseRowJson ≡ RevenueRow
    }
    const r = await query<{ key: string; earnings: string; page_views: string; clicks: string }>(
      `SELECT key, earnings, page_views, clicks FROM seo_adsense
        WHERE dim = $1 AND date = $2 ORDER BY earnings DESC LIMIT $3`,
      [dim, date, limit],
    );
    return r.map((x) => ({ key: x.key, earnings: Number(x.earnings), pageViews: Number(x.page_views), clicks: Number(x.clicks) }));
  }, []);
}
