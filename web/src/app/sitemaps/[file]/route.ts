import { CHUNK, STATIC, nonCityCategories, categoryChunkCount } from "@/lib/seo/sitemap-source";
import { isRedirectedPath } from "@/lib/seo/slug-redirect-path";
import { cityChunkBoundaries, cityChunkCountSafe, indexableCityPathsAfter } from "@/lib/db/seo";
import { canonicalCountryPath } from "@/lib/seo/country-canonical";
import { categorySitemapMeta } from "@/lib/seo/lastmod";
import { edgeTtlForCategory, sitemapResponse } from "@/lib/seo/sitemap-http";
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

/**
 * Re-key every entry's COUNTRY segment onto the slug the target page canonicalises to.
 *
 * The place store indexes ~30 countries under a different English name than Intl gives us —
 * "turkey" vs "turkiye", "hong-kong" vs "hong-kong-sar-china". allCountrySlugs() has re-keyed the
 * bare country list since the /country hub hit this, but the PATH generators never did, so the
 * sitemap kept advertising URLs their own pages disavow. Measured live 2026-08-22 on 40-URL
 * samples: 5% of region-hubs, 5% of wind-energy. Those URLs resolve and answer 200, so nothing
 * looked broken — they simply earn an "alternative page with proper canonical tag" verdict and
 * spend the crawl for nothing. The segment rule and its safety argument live with the function.
 */
const canonicalCountry = (entries: Entry[]): Entry[] =>
  entries.map((e) => {
    const path = canonicalCountryPath(e.path);
    return path === e.path ? e : { ...e, path };
  });

/** Everything a chunk's entries must pass before they are written out. */
const sitemapReady = (entries: Entry[]): Entry[] => notRedirected(canonicalCountry(entries));

/**
 * How many chunks this category HAS right now. null = no such category.
 *
 * Needed because a chunk index past the end used to be indistinguishable from a real one: the
 * array slice returned [], urlset([]) rendered a perfectly valid empty <urlset>, and the route
 * answered 200. Measured on 2026-08-22, Google was still fetching 32 such files — the leftovers of
 * categories that shrank (air-quality-history 13 chunks -> 1, forecast-confidence 7 -> 1,
 * soaring-weather 7 -> 1, surf-weather 7 -> 1) — and getting an empty 200 every time, so nothing
 * ever told it to stop. `surf-weather-6.xml` was last fetched hours before that measurement,
 * eleven days after leaving the index.
 */
async function chunkCountFor(category: string): Promise<number | null> {
  if (category === "core") return 1;
  if (category === "cities") return await cityChunkCountSafe(CHUNK);
  const cat = (await nonCityCategories()).find((c) => c.key === category);
  if (!cat) return null;
  return await categoryChunkCount(cat.key);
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
    return sitemapReady(paths.map((p) => ({ path: p, priority: 0.9 })));
  }
  const cat = (await nonCityCategories()).find((c) => c.key === category);
  if (!cat) return null;
  return sitemapReady(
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
  const chunk = Number(chunkStr);

  // A chunk index past the end is GONE, not empty — say so, or a crawler keeps asking forever.
  // The `count > 0` guard is what makes this safe: cityChunkCountSafe answers 0 when the place
  // store is unreachable, and without the guard a backend blip would turn all ~33 cities chunks
  // into 410s and tell Google to forget 128k URLs. A count of 0 means "we don't know", so we fall
  // through to the old behaviour instead of asserting something irreversible.
  const count = await chunkCountFor(category);
  if (count === null) return new Response("Not found", { status: 404 });
  if (count > 0 && chunk >= count) {
    return new Response("Gone", {
      status: 410,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=86400" },
    });
  }

  const entries = await entriesFor(category, chunk);
  if (entries === null) return new Response("Not found", { status: 404 });

  // A chunk INSIDE the valid range that comes back empty is a failed fetch, not a state — and the
  // most expensive kind of failure this route can have, because it is invisible. An empty list
  // renders a syntactically perfect `<urlset>`, answers 200, and `revalidate = 86400` then freezes
  // that answer for a day; Google reads "this file holds nothing" and drops what it held before.
  //
  // Measured live on 2026-08-27: ten of the 34 `cities` chunks were serving 209-byte empty files,
  // among them cities-0 — the one that carries the LARGEST cities, because the list is ordered by
  // population. Berlin, Paris, London, New York, Tokyo, Shanghai, Cairo, Istanbul: none of them
  // were in the sitemap. Roughly 40,000 URLs, and the most valuable ones. The data was never the
  // problem — the API answered `/sitemap/paths?limit=4` with Shanghai, Beijing, Shenzhen, Guangzhou
  // throughout. One transient empty read had been cached, and nothing ever said otherwise.
  //
  // 503 + no-store is the honest answer: it tells the crawler to come back rather than to forget,
  // and it keeps the bad read out of the cache so the next request re-fetches. The `count > 0`
  // guard matters as much here as it does for the 410 above — count 0 means "the store did not
  // answer", and turning that into 503 across every chunk would take the whole sitemap down over a
  // backend blip. Only a chunk the index CLAIMS exists may fail this way.
  if (entries.length === 0 && count > 0 && chunk < count) {
    return new Response(`Sitemap chunk ${file} resolved to zero entries — refusing to serve it as empty`, {
      status: 503,
      headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
    });
  }
  // Truthful freshness: forecast-driven categories are daily/today; structural pages carry
  // their editorial epoch + weekly/monthly changefreq (not "today" on every ISR rebuild).
  // The chunk index goes in because `cities` is ordered population DESC, so it is the only thing
  // that tells the resolver whether this file holds Shanghai or a 400-soul village.
  const { lastmod, changefreq } = categorySitemapMeta(category, now, chunk);
  const body = await urlset(entries, lastmod, changefreq);
  warnIfNearLimit(file, body, entries.length);
  // Same lastmod the INDEX advertises for this file (both call categorySitemapMeta), so the two
  // levels can never contradict each other — and the ETag lets an unchanged chunk answer 304.
  return sitemapResponse(body, lastmod, req, edgeTtlForCategory(category));
}
