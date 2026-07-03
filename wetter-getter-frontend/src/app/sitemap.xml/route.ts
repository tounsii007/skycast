import { NextResponse } from "next/server";
import { SITE } from "@/lib/seo";
import { sitemapChunkBounds } from "@/lib/db";

// Sitemap INDEX over the whole place store (~4.7M shadow-free places × 3 locales).
// Each chunk URL carries its own id range (places-{lo}..{hi}.xml), so chunk routes
// stay stateless and serve a fast primary-key range scan. Regenerated daily.
export const revalidate = 86400;

const PLACES_PER_CHUNK = 3000; // ×15 locale URLs = 45k, under the 50k-per-file sitemap limit

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function GET() {
  const bounds = await sitemapChunkBounds(PLACES_PER_CHUNK);
  const lastmod = today();
  const files = [
    `${SITE}/sitemaps/static.xml`,
    ...bounds.map((b) => `${SITE}/sitemaps/places-${b.lo}..${b.hi}.xml`),
  ];
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    files.map((f) => `<sitemap><loc>${f}</loc><lastmod>${lastmod}</lastmod></sitemap>`).join("\n") +
    `\n</sitemapindex>\n`;
  return new NextResponse(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
