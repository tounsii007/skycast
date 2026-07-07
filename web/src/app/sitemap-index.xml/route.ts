import { SITE_URL } from "@/lib/site";

/**
 * Legacy alias. The sitemap index moved to the conventional /sitemap.xml (LEVEL 1
 * of the hierarchy); this path used to hold it while the app still used Next's
 * generateSitemaps (which reserved /sitemap.xml). A permanent redirect keeps any
 * previously-advertised /sitemap-index.xml pointing crawlers at the current index.
 */
export const dynamic = "force-static";

export function GET(): Response {
  return Response.redirect(`${SITE_URL}/sitemap.xml`, 308);
}
