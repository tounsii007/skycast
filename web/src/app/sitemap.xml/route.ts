import { SITE_URL } from "@/lib/site";
import { CHUNK, nonCityCategories, categoryChunkCount } from "@/lib/seo/sitemap-source";
import { cityChunkCountSafe } from "@/lib/db/seo";

/**
 * The sitemap INDEX, served at the conventional /sitemap.xml (what crawlers auto-probe
 * and robots.txt advertises). It lists EVERY category chunk directly as a <sitemap>
 * (/sitemaps/<category>-<chunk>.xml, served by app/sitemaps/[file]/route.ts):
 *
 *   core-0                     → the app's interactive views
 *   countries / airports /     → bounded array-backed SEO categories
 *   climate / best-weather /
 *   air-quality / pollen /
 *   travel / maps / news /
 *   events / compare-picks /
 *   regions / variants / compare
 *   cities-0..N                → the /weather/<country>/<city> bulk, DB keyset-streamed
 *
 * FLAT, not nested: a sitemap index may only reference URL sitemaps, NOT other indexes
 * (Google rejects nested sitemap-index files). At ≤ 50k <sitemap> entries a single flat
 * index covers the whole tree (~160 chunks today, room for millions of URLs). Category
 * naming still lets Search Console report coverage per page-type.
 *
 * force-dynamic so the DB-backed `cities` chunk count is taken against the LIVE store on every
 * request, never frozen at build: `revalidate` alone still PRERENDERS this route handler at build
 * time, where the api/Postgres is unreachable — that baked a 0-city index and served it stale for a
 * whole revalidate window (all 410k city URLs missing from the index). The response still carries a
 * long edge Cache-Control (s-maxage) so a crawler-facing CDN caches it; the count runs against the
 * api only on a cache miss.
 */
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  const now = new Date();
  const lastmod = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  ).toISOString();

  const files: string[] = ["core-0"];
  for (const cat of await nonCityCategories()) {
    const chunks = await categoryChunkCount(cat.key);
    for (let i = 0; i < chunks; i++) files.push(`${cat.key}-${i}`);
  }
  // City bulk (0 when the place store is unreachable — graceful).
  const cityChunks = await cityChunkCountSafe(CHUNK);
  for (let i = 0; i < cityChunks; i++) files.push(`cities-${i}`);

  const entries = files
    .map(
      (f) =>
        `  <sitemap><loc>${SITE_URL}/sitemaps/${f}.xml</loc><lastmod>${lastmod}</lastmod></sitemap>`,
    )
    .join("\n");
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    // Browser-only pretty-print (see /sitemap.xsl) — crawlers ignore this PI and read the raw index.
    `<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>\n` +
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `${entries}\n` +
    `</sitemapindex>\n`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
