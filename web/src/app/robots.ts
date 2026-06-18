import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * /robots.txt (App Router file convention). Allow crawling of the marketing /
 * app surface, but keep crawlers out of the JSON API routes (no SEO value, and
 * they hit upstream rate limits). Points to the sitemap for discovery.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/api/",
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
