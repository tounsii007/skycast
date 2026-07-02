import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { pathHreflang } from "@/lib/seo/i18n-seo";
import { CHUNK, STATIC, nonCityPaths, localizableSet, nonCityChunkCount } from "@/lib/seo/sitemap-source";
import { cityChunkCountSafe, cityChunkBoundaries, indexableCityPathsAfter } from "@/lib/db/seo";

/**
 * Split sitemap (App Router `generateSitemaps`). Google caps a sitemap at 50 000
 * URLs, so all the auto-generated SEO pages are chunked. The chunk files live at
 * /sitemap/<id>.xml; a sitemap INDEX listing them all is served separately at
 * /sitemap.xml (app/sitemap.xml/route.ts) — Next does NOT auto-generate that
 * index when generateSitemaps is used, and robots.txt points crawlers to it.
 *
 *   id 0      → the app's primary interactive views
 *   id 1..N   → every SEO page (city weather + region-qualified twins + country +
 *               best-weather + airport + air-quality + pollen + compare), CHUNK
 *               URLs at a time
 *
 * The path list + chunk math live in lib/seo/sitemap-source so this route and the
 * index route can never disagree on how many chunks exist.
 */
// Layout: id 0 = static app views; ids 1..N = NON-CITY SEO paths (hubs, secondary,
// variants, climate, compare, curated); ids N+1..M = the /weather/<country>/<city>
// bulk, streamed from Postgres via keyset pagination (no giant in-memory list).
export async function generateSitemaps(): Promise<{ id: number }[]> {
  const nonCity = nonCityChunkCount();
  // Safe variant: without a reachable place store (build machines, CI) the
  // city bulk is omitted rather than failing the whole sitemap collection.
  const city = await cityChunkCountSafe(CHUNK);
  return Array.from({ length: 1 + nonCity + city }, (_, id) => ({ id }));
}

// NEXT 16 BREAKING CHANGE (v16.0.0): the `id` from generateSitemaps is passed as a
// Promise that resolves to a STRING — it MUST be awaited + coerced. The old
// `{ id }: { id: number }` + `id === 0` silently produced EMPTY sitemaps (a Promise is
// never === 0, and `(Promise - 1) * CHUNK` is NaN → slice(NaN) → []).
export default async function sitemap(props: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const id = Number(await props.id);
  // Daily-stable lastmod (start of today UTC) — honoured by crawlers without churning
  // 1.4M timestamps every minute.
  const now = new Date();
  const lastModified = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  if (id === 0) {
    return STATIC.map(({ path, priority }) => ({
      url: `${SITE_URL}${path}`,
      lastModified,
      changeFrequency: "daily",
      priority,
    }));
  }
  const localizable = localizableSet();
  const toEntry = (p: string): MetadataRoute.Sitemap[number] => ({
    url: `${SITE_URL}${p}`,
    lastModified,
    changeFrequency: "daily" as const,
    priority: 0.6,
    // Declare the /<lang>/ variants as hreflang alternates for the localizable paths.
    ...(localizable.has(p) ? { alternates: { languages: pathHreflang(p, SITE_URL) } } : {}),
  });

  const nonCity = nonCityChunkCount();
  if (id <= nonCity) {
    // NON-CITY chunk (1-indexed within the non-city section).
    return nonCityPaths().slice((id - 1) * CHUNK, id * CHUNK).map(toEntry);
  }
  // CITY chunk — streamed from Postgres via keyset (O(limit) at any depth).
  const cityIdx = id - 1 - nonCity; // 0-based city chunk index
  const boundaries = await cityChunkBoundaries(CHUNK);
  const cursor = cityIdx === 0 ? null : (boundaries[cityIdx - 1] ?? null);
  const { paths } = await indexableCityPathsAfter(cursor, CHUNK);
  return paths.map(toEntry);
}
