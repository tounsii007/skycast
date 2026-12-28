import { SITE_URL } from "@/lib/site";
import { CHUNK, nonCityCategories, categoryChunkCount } from "@/lib/seo/sitemap-source";
import { cityChunkCountSafe } from "@/lib/db/seo";
import { categorySitemapMeta } from "@/lib/seo/lastmod";
import { sitemapResponse } from "@/lib/seo/sitemap-http";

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

export async function GET(req: Request): Promise<Response> {
  const now = new Date();
  const cityChunks = await cityChunkCountSafe(CHUNK);
  if (cityChunks === 0) {
    // The safe count conflates an unavailable place store with zero. A partial
    // index would turn the outage into a cacheable removal of all city shards.
    return new Response("City sitemap temporarily unavailable", {
      status: 503,
      headers: { "cache-control": "no-store", "retry-after": "60" },
    });
  }

  const files: string[] = ["core-0"];
  for (const cat of await nonCityCategories()) {
    const chunks = await categoryChunkCount(cat.key);
    for (let i = 0; i < chunks; i++) files.push(`${cat.key}-${i}`);
  }
  for (let i = 0; i < cityChunks; i++) files.push(`cities-${i}`);

  // Each child's lastmod comes from the SAME resolver the chunk route uses, so the two levels
  // agree. They did not: the index stamped every one of its 328 entries with "today" while the
  // chunks themselves reported the content epoch (2026-07-14) — measured live 19.08.2026. Google
  // checks lastmod for plausibility and drops the signal entirely when it looks unreliable, and a
  // parent that contradicts its own children on every single file is exactly that. Getting it
  // right is what lets Google skip the ~90% of chunks that genuinely did not change.
  // Resolved ONCE per file and reused for both the rows and the index's own lastmod below. It used
  // to be computed twice from two independent re-parses of the filename; with `cities` now
  // answering per CHUNK rather than per category (see CITY_DAILY_CHUNKS), two parses is two chances
  // to disagree about the same file — and this route's whole job is to not contradict its children.
  const lastmods = files.map((f) => {
    const m = /^(.+)-(\d+)$/.exec(f);
    return categorySitemapMeta(m ? m[1] : f, now, m ? Number(m[2]) : undefined).lastmod;
  });
  const entries = files
    .map((f, i) => `  <sitemap><loc>${SITE_URL}/sitemaps/${f}.xml</loc><lastmod>${lastmods[i]}</lastmod></sitemap>`)
    .join("\n");
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    // Browser-only pretty-print (see /sitemap.xsl) — crawlers ignore this PI and read the raw index.
    `<?xml-stylesheet type="text/xsl" href="/sitemap.xsl"?>\n` +
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `${entries}\n` +
    `</sitemapindex>\n`;
  // The index's OWN lastmod is the newest of its children — it changes whenever any chunk does,
  // which is precisely when a crawler needs to re-read it.
  const newest = lastmods.reduce((a, b) => (a > b ? a : b), "1970-01-01T00:00:00.000Z");
  return sitemapResponse(xml, newest, req);
}
