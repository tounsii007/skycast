import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { allCityPaths, cityPathCount } from "@/lib/seo/locations";

/**
 * Split sitemap (App Router `generateSitemaps`). Google caps a sitemap at 50 000
 * URLs, so the ~19 k auto-generated city weather pages are chunked; a sitemap
 * INDEX at /sitemap.xml points at /sitemap/<id>.xml.
 *
 *   id 0      → the app's primary interactive views
 *   id 1..N   → the /weather/<country>/<city> SEO pages, CHUNK at a time
 */
const CHUNK = 25000;

const STATIC: Array<{ path: string; priority: number }> = [
  { path: "/", priority: 1 },
  { path: "/map", priority: 0.8 },
  { path: "/outlook", priority: 0.8 },
  { path: "/travel", priority: 0.7 },
  { path: "/pro", priority: 0.7 },
  { path: "/copilot", priority: 0.7 },
  { path: "/climate", priority: 0.6 },
  { path: "/history", priority: 0.6 },
];

export async function generateSitemaps(): Promise<{ id: number }[]> {
  const cityChunks = Math.max(1, Math.ceil(cityPathCount() / CHUNK));
  return Array.from({ length: 1 + cityChunks }, (_, id) => ({ id }));
}

export default async function sitemap({ id }: { id: number }): Promise<MetadataRoute.Sitemap> {
  if (id === 0) {
    return STATIC.map(({ path, priority }) => ({
      url: `${SITE_URL}${path}`,
      changeFrequency: "daily",
      priority,
    }));
  }
  const paths = allCityPaths();
  const slice = paths.slice((id - 1) * CHUNK, id * CHUNK);
  return slice.map((p) => ({
    url: `${SITE_URL}${p}`,
    changeFrequency: "daily",
    priority: 0.6,
  }));
}
