import { SITE_URL } from "@/lib/site";
import { CHUNK, STATIC, nonCityCategories, sitemapHreflang } from "@/lib/seo/sitemap-source";
import { cityChunkBoundaries, indexableCityPathsAfter } from "@/lib/db/seo";
import { categorySitemapMeta } from "@/lib/seo/lastmod";

/**
 * The URL-chunk sitemaps, served at /sitemaps/<category>-<chunk>.xml and listed by the
 * FLAT index at /sitemap.xml. Segmenting by category (cities, countries, airports,
 * air-quality, pollen, climate, best-weather, travel, maps, news, events, compare-picks
 * + internal regions/variants/compare/core) lets Google Search Console report index
 * coverage PER page-type. (No sub-index layer — Google rejects nested sitemap indexes.)
 *
 * ISR (revalidate) — NOT build-static: the `cities` category streams from Postgres,
 * which is unreachable during `docker build` (the image builds offline). Rendering on
 * demand + a day's edge cache keeps the sitemap always-correct without a DB at build.
 */
export const revalidate = 86400;

interface Entry {
  path: string;
  priority: number;
}

// Google rejects any single sitemap file over 50 MB (uncompressed) or 50 000 URLs. We
// warn at 90% of each ceiling so an inflating chunk is caught in the logs LONG before
// rejection. The byte limit is the binding one for hreflang-heavy chunks: cities-0 carries
// 35 <xhtml:link> alternates on each top-10k-city URL (~3.5 KB/URL). At CHUNK=8000 a fully
// heavy chunk runs ~28 MB / 56% of the ceiling (was ~38 MB / 76% at CHUNK=25000). If this
// ever fires, lower CHUNK again or the localizable-city cap (topCityPaths) — see docs/seo.
const SITEMAP_WARN_BYTES = 45 * 1024 * 1024; // 45 MB (90% of the 50 MB ceiling)
const SITEMAP_WARN_URLS = 45_000; // 90% of the 50 000-URL ceiling

function warnIfNearLimit(file: string, body: string, urls: number): void {
  const bytes = Buffer.byteLength(body, "utf8");
  if (bytes > SITEMAP_WARN_BYTES || urls > SITEMAP_WARN_URLS) {
    console.warn(
      `[sitemap] ${file} approaching Google's per-file limit: ` +
        `${(bytes / 1048576).toFixed(1)} MB / ${urls} URLs ` +
        `(ceiling 50 MB / 50000) — lower CHUNK or the localizable-city cap.`,
    );
  }
}

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

async function urlset(entries: Entry[], lastmod: string, changefreq: string): Promise<string> {
  // sitemapHreflang is async. It used to be called WITHOUT await, so `hl` was a Promise —
  // always truthy, and Object.entries(promise) is [] — which meant every chunk shipped with
  // zero <xhtml:link> alternates while looking like it emitted them. The xmlns is declared
  // below and the tests assert the cluster, so nothing pointed at the gap.
  const clusters = await Promise.all(entries.map((e) => sitemapHreflang(e.path, SITE_URL)));
  const rows = entries
    .map((e, i) => {
      const hl = clusters[i];
      const alts = hl
        ? Object.entries(hl)
            .map(([lang, href]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${esc(href)}"/>`)
            .join("")
        : "";
      return (
        `<url><loc>${esc(SITE_URL + e.path)}</loc><lastmod>${lastmod}</lastmod>` +
        `<changefreq>${changefreq}</changefreq><priority>${e.priority}</priority>${alts}</url>`
      );
    })
    .join("\n");
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    // Browser-only pretty-print: crawlers ignore this PI and read the raw XML; browsers render
    // /sitemap.xsl so a human opening the file sees a styled table, not Chrome's raw-source fallback.
    `<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n` +
    `${rows}\n</urlset>\n`
  );
}

/** Resolve one category chunk to its URL entries. Returns null for an unknown category. */
async function entriesFor(category: string, chunk: number): Promise<Entry[] | null> {
  if (category === "core") {
    // The app's own interactive views (own per-path priority).
    return chunk === 0 ? STATIC.map((s) => ({ path: s.path, priority: s.priority })) : [];
  }
  if (category === "cities") {
    // The /weather/<country>/<city> bulk — keyset-streamed from Postgres (O(limit) at depth).
    const boundaries = await cityChunkBoundaries(CHUNK);
    const cursor = chunk === 0 ? null : boundaries[chunk - 1] ?? null;
    const { paths } = await indexableCityPathsAfter(cursor, CHUNK);
    return paths.map((p) => ({ path: p, priority: 0.9 }));
  }
  const cat = (await nonCityCategories()).find((c) => c.key === category);
  if (!cat) return null;
  return cat
    .build()
    .slice(chunk * CHUNK, (chunk + 1) * CHUNK)
    .map((p) => ({ path: p, priority: cat.priority }));
}

export async function GET(_req: Request, ctx: { params: Promise<{ file: string }> }): Promise<Response> {
  const { file } = await ctx.params;
  const now = new Date();
  const headers = {
    "Content-Type": "application/xml; charset=utf-8",
    "Cache-Control": "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
  };

  // <category>-<chunk>.xml — greedy category so hyphenated keys (air-quality,
  // best-weather, compare-picks) parse; the trailing -<digits> is the chunk index.
  const m = /^(.+)-(\d+)\.xml$/.exec(file);
  if (!m) return new Response("Not found", { status: 404 });
  const [, category, chunkStr] = m;
  const entries = await entriesFor(category, Number(chunkStr));
  if (entries === null) return new Response("Not found", { status: 404 });
  // Truthful freshness: forecast-driven categories are daily/today; structural pages carry
  // their editorial epoch + weekly/monthly changefreq (not "today" on every ISR rebuild).
  const { lastmod, changefreq } = categorySitemapMeta(category, now);
  const body = await urlset(entries, lastmod, changefreq);
  warnIfNearLimit(file, body, entries.length);
  return new Response(body, { headers });
}
