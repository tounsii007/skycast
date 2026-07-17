import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * /robots.txt (App Router file convention). Allow crawling of the marketing /
 * app surface, but keep crawlers out of the JSON API routes (no SEO value, and
 * they hit upstream rate limits). Points to the sitemap INDEX for discovery.
 *
 * 3-level sitemap hierarchy: the main index is at the conventional /sitemap.xml
 * (app/sitemap.xml/route.ts) → per-category sub-indexes /sitemaps/<category>.xml →
 * URL chunks /sitemaps/<category>-<chunk>.xml (app/sitemaps/[file]/route.ts). We
 * advertise /sitemap.xml (the URL crawlers auto-probe). The old /sitemap-index.xml
 * 308-redirects to it.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // /api/ has no SEO value and hits upstream rate limits. /search is a query-driven
      // utility surface (noindex already) — disallow it too so crawl budget isn't spent
      // on parameterised result pages.
      disallow: ["/api/", "/search"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
