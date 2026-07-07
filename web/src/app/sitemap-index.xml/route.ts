import { SITE_URL } from "@/lib/site";
import { CHUNK, nonCityCategories, categoryChunkCount } from "@/lib/seo/sitemap-source";
import { cityChunkCountSafe } from "@/lib/db/seo";

/**
 * Sitemap INDEX served at /sitemap-index.xml — the URL robots.txt advertises and the
 * first thing Google fetches. It lists every NAMED category sitemap chunk
 * (/sitemaps/<category>-<chunk>.xml, served by app/sitemaps/[file]/route.ts):
 *
 *   core-0                     → the app's interactive views
 *   countries / airports /     → bounded, array-backed SEO categories
 *   climate / best-weather /
 *   air-quality / pollen /
 *   travel / maps / news /
 *   events / regions / variants / compare
 *   cities-0..N                → the /weather/<country>/<city> bulk, DB keyset-streamed
 *
 * Segmenting by category lets Search Console report index coverage per page-type.
 * ISR (revalidate) so the DB-backed city chunk count is taken against the LIVE store,
 * never frozen at build (Postgres is unreachable during `docker build`).
 */
export const revalidate = 3600;

export async function GET(): Promise<Response> {
  const now = new Date();
  const lastmod = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  ).toISOString();

  const files: string[] = ["core-0"];
  for (const cat of nonCityCategories()) {
    const chunks = categoryChunkCount(cat.key);
    for (let i = 0; i < chunks; i++) files.push(`${cat.key}-${i}`);
  }
  // City bulk (0 when the place store is unreachable — graceful, same as before).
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
