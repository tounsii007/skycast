import { SITE_URL } from "@/lib/site";
import { pathHreflang } from "@/lib/seo/i18n-seo";
import { CHUNK, STATIC, nonCityCategories, localizableSet } from "@/lib/seo/sitemap-source";
import { cityChunkBoundaries, indexableCityPathsAfter } from "@/lib/db/seo";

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

function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function urlset(entries: Entry[], lastmod: string, localizable: Set<string>): string {
  const rows = entries
    .map((e) => {
      const alts = localizable.has(e.path)
        ? Object.entries(pathHreflang(e.path, SITE_URL))
            .map(([lang, href]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${esc(href)}"/>`)
            .join("")
        : "";
      return (
        `<url><loc>${esc(SITE_URL + e.path)}</loc><lastmod>${lastmod}</lastmod>` +
        `<changefreq>daily</changefreq><priority>${e.priority}</priority>${alts}</url>`
      );
    })
    .join("\n");
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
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
  const cat = nonCityCategories().find((c) => c.key === category);
  if (!cat) return null;
  return cat
    .build()
    .slice(chunk * CHUNK, (chunk + 1) * CHUNK)
    .map((p) => ({ path: p, priority: cat.priority }));
}

export async function GET(_req: Request, ctx: { params: Promise<{ file: string }> }): Promise<Response> {
  const { file } = await ctx.params;
  const now = new Date();
  const lastmod = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  ).toISOString();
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
  return new Response(urlset(entries, lastmod, localizableSet()), { headers });
}
