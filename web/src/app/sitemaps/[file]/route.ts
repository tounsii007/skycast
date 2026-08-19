import { CHUNK, STATIC, nonCityCategories } from "@/lib/seo/sitemap-source";
import { isRedirectedPath } from "@/lib/seo/slug-redirect-path";
import { cityChunkBoundaries, indexableCityPathsAfter } from "@/lib/db/seo";
import { categorySitemapMeta } from "@/lib/seo/lastmod";
import { sitemapResponse } from "@/lib/seo/sitemap-http";
import { type Entry, urlset, warnIfNearLimit } from "@/lib/seo/sitemap-render";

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

/**
 * Drop anything the proxy would 301.
 *
 * A sitemap that advertises a redirecting URL earns a "Page with redirect" row in Search Console
 * for every one of them, and spends the crawl on a hop instead of a page. Most renamed slugs
 * cannot appear here at all — the migration rewrote the row, so the old slug no longer exists to
 * be listed. The OSM name-twins are the case that can: both rows survive, one of them redirects,
 * and only this filter keeps it out of the file.
 */
const notRedirected = (entries: Entry[]): Entry[] => entries.filter((e) => !isRedirectedPath(e.path));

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
    return notRedirected(paths.map((p) => ({ path: p, priority: 0.9 })));
  }
  const cat = (await nonCityCategories()).find((c) => c.key === category);
  if (!cat) return null;
  return notRedirected(
    cat
      .build()
      .slice(chunk * CHUNK, (chunk + 1) * CHUNK)
      .map((p) => ({ path: p, priority: cat.priority })),
  );
}

export async function GET(req: Request, ctx: { params: Promise<{ file: string }> }): Promise<Response> {
  const { file } = await ctx.params;
  const now = new Date();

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
  // Same lastmod the INDEX advertises for this file (both call categorySitemapMeta), so the two
  // levels can never contradict each other — and the ETag lets an unchanged chunk answer 304.
  return sitemapResponse(body, lastmod, req);
}
