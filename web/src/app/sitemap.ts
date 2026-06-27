import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { pathHreflang } from "@/lib/seo/i18n-seo";
import { CHUNK, STATIC, seoPaths, localizableSet, sitemapChunkCount } from "@/lib/seo/sitemap-source";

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
export async function generateSitemaps(): Promise<{ id: number }[]> {
  const chunks = sitemapChunkCount();
  return Array.from({ length: 1 + chunks }, (_, id) => ({ id }));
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
  const slice = seoPaths().slice((id - 1) * CHUNK, id * CHUNK);
  return slice.map((p) => ({
    url: `${SITE_URL}${p}`,
    lastModified,
    changeFrequency: "daily" as const,
    priority: 0.6,
    // Declare the /<lang>/ variants as hreflang alternates (incl. x-default + en) for
    // the localizable paths, so Google clusters the language cluster from the sitemap.
    ...(localizable.has(p) ? { alternates: { languages: pathHreflang(p, SITE_URL) } } : {}),
  }));
}
