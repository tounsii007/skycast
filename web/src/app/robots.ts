import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * /robots.txt (App Router file convention). Allow crawling of the marketing /
 * app surface, but keep crawlers out of the JSON API routes (no SEO value, and
 * they hit upstream rate limits). Points to the sitemap INDEX for discovery.
 *
 * The sitemap is split via generateSitemaps into /sitemap/<id>.xml chunks; Next
 * does NOT auto-generate an index for those and reserves /sitemap.xml itself, so
 * the crawlable index lives at /sitemap-index.xml (app/sitemap-index.xml/route.ts)
 * and that is what we advertise here — pointing at the bare /sitemap.xml would 404.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/api/",
    },
    sitemap: `${SITE_URL}/sitemap-index.xml`,
    host: SITE_URL,
  };
}
