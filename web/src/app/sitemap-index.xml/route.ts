import { SITE_URL } from "@/lib/site";
import { CHUNK, nonCityChunkCount } from "@/lib/seo/sitemap-source";
import { cityChunkCountSafe } from "@/lib/db/seo";

/**
 * Sitemap INDEX served at /sitemap-index.xml — the URL robots.txt advertises and
 * the first thing Google fetches. Next does NOT auto-generate an index when a
 * sitemap is split via generateSitemaps (those only produce /sitemap/<id>.xml
 * chunks), and it RESERVES the /sitemap.xml path for the metadata convention, so
 * a custom index has to live at a non-reserved path. Without it, crawlers never
 * discover the ~1 M chunked URLs.
 *
 * It lists every chunk file (ids 0..total-1) as a <sitemap> entry. The chunk
 * count comes from the same lib/seo/sitemap-source the chunks themselves use, so
 * the index can't drift out of sync with what app/sitemap.ts emits.
 */
export const dynamic = "force-static";

export async function GET(): Promise<Response> {
  // 1 static chunk + the non-city SEO chunks + the DB-backed city chunks
  // (0 when the place store is unreachable — same degradation as sitemap.ts).
  const total = 1 + nonCityChunkCount() + (await cityChunkCountSafe(CHUNK));
  // Daily-stable lastmod (start of today UTC) — matches the per-chunk lastmod.
  const now = new Date();
  const lastmod = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  ).toISOString();
  const entries = Array.from(
    { length: total },
    (_, id) =>
      `  <sitemap><loc>${SITE_URL}/sitemap/${id}.xml</loc><lastmod>${lastmod}</lastmod></sitemap>`,
  ).join("\n");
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
