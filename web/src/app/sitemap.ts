import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * /sitemap.xml (App Router file convention). Lists the primary views. Content is
 * live weather (effectively always fresh), so every route advertises a daily
 * change frequency; the dashboard home carries the top priority and the feature
 * views sit just below it. (/cities now 307-redirects into the unified /map.)
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const routes: Array<{ path: string; priority: number }> = [
    { path: "/", priority: 1 },
    { path: "/map", priority: 0.8 },
    { path: "/outlook", priority: 0.8 },
    { path: "/travel", priority: 0.7 },
    { path: "/pro", priority: 0.7 },
    { path: "/copilot", priority: 0.7 },
  ];
  return routes.map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "daily",
    priority,
  }));
}
