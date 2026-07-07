import "server-only";
// Google Search Console REST client (dependency-free). Two endpoints drive the SEO
// dashboard's Phase-2 data:
//   • searchAnalytics.query — clicks/impressions/ctr/position by query | page | country
//   • sitemaps.list         — submitted/indexed/errors per submitted sitemap
// All calls no-op (return []/null) when GSC is unconfigured, so the caller never breaks.
import { getGscAccessToken, gscConfigured } from "./google-auth";

/** The GSC property, e.g. "sc-domain:wettergetter.de" or "https://wettergetter.de/". */
function siteUrl(): string {
  return process.env.GSC_SITE_URL ?? "";
}

const API = "https://searchconsole.googleapis.com/webmasters/v3";

export type SearchDimension = "query" | "page" | "country";

export interface SearchRow {
  key: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

/** One page of Search Analytics for a single dimension over [startDate, endDate] (inclusive,
 *  YYYY-MM-DD). GSC caps 25 000 rows/page; we keyset by startRow until a short page. */
export async function searchAnalytics(
  dimension: SearchDimension,
  startDate: string,
  endDate: string,
  maxRows = 50_000,
): Promise<SearchRow[]> {
  if (!gscConfigured()) return [];
  const token = await getGscAccessToken();
  if (!token) return [];

  const url = `${API}/sites/${encodeURIComponent(siteUrl())}/searchAnalytics/query`;
  const out: SearchRow[] = [];
  const PAGE = 25_000;
  for (let startRow = 0; startRow < maxRows; startRow += PAGE) {
    const res = await fetch(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({
        startDate,
        endDate,
        dimensions: [dimension],
        rowLimit: Math.min(PAGE, maxRows - startRow),
        startRow,
        dataState: "all",
      }),
    });
    if (!res.ok) {
      throw new Error(`GSC searchAnalytics ${dimension} failed: ${res.status} ${await res.text().catch(() => "")}`);
    }
    const j = (await res.json()) as { rows?: Array<{ keys: string[]; clicks: number; impressions: number; ctr: number; position: number }> };
    const rows = j.rows ?? [];
    for (const r of rows) {
      out.push({ key: r.keys[0], clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position });
    }
    if (rows.length < PAGE) break; // short page → no more data
  }
  return out;
}

export interface SitemapStatus {
  path: string;
  submitted: number;
  indexed: number;
  warnings: number;
  errors: number;
}

/** Per-sitemap submission status. GSC returns each submitted sitemap (incl. children of a
 *  submitted index) with per-content-type counts; we sum the content types per sitemap. */
export async function listSitemaps(): Promise<SitemapStatus[]> {
  if (!gscConfigured()) return [];
  const token = await getGscAccessToken();
  if (!token) return [];

  const url = `${API}/sites/${encodeURIComponent(siteUrl())}/sitemaps`;
  const res = await fetch(url, { headers: { authorization: `Bearer ${token}` } });
  if (!res.ok) {
    throw new Error(`GSC sitemaps.list failed: ${res.status} ${await res.text().catch(() => "")}`);
  }
  const j = (await res.json()) as {
    sitemap?: Array<{
      path: string;
      errors?: string;
      warnings?: string;
      contents?: Array<{ submitted?: string; indexed?: string }>;
    }>;
  };
  return (j.sitemap ?? []).map((s) => {
    const submitted = (s.contents ?? []).reduce((a, c) => a + Number(c.submitted ?? 0), 0);
    const indexed = (s.contents ?? []).reduce((a, c) => a + Number(c.indexed ?? 0), 0);
    return { path: s.path, submitted, indexed, warnings: Number(s.warnings ?? 0), errors: Number(s.errors ?? 0) };
  });
}
