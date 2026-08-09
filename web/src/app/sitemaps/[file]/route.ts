import { CHUNK, STATIC, nonCityCategories } from "@/lib/seo/sitemap-source";
import { cityChunkBoundaries, indexableCityPathsAfter } from "@/lib/db/seo";
import { categorySitemapMeta } from "@/lib/seo/lastmod";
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
