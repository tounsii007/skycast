import { NextResponse } from "next/server";
import { SITE } from "@/lib/seo";
import { sitemapChunkBounds } from "@/lib/db";

// Sitemap INDEX over the whole place store (~4.7M shadow-free places × 3 locales).
// Each chunk URL carries its own id range (places-{lo}..{hi}.xml), so chunk routes
// stay stateless and serve a fast primary-key range scan.
//
// Generated per request against the LIVE store, never prerendered at build: Postgres is
// unreachable during `docker build` (the image builds offline by design), and an ISR
// snapshot taken then would pin a near-empty index for a full day. `force-dynamic` keeps
// it always-correct; the response's s-maxage lets the edge cache absorb crawler hits.
export const dynamic = "force-dynamic";

const PLACES_PER_CHUNK = 3000; // ×15 locale URLs = 45k, under the 50k-per-file sitemap limit

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function GET() {
  // Degrade gracefully if the store is briefly unreachable — a static-only index is far
  // better than a 500 to a crawler (the full chunk list returns on the next hit), and it
  // lets the build run with no DB at all.
  let bounds: Awaited<ReturnType<typeof sitemapChunkBounds>> = [];
  try {
    bounds = await sitemapChunkBounds(PLACES_PER_CHUNK);
  } catch {
    bounds = [];
  }
  const lastmod = today();
  const files = [
    `${SITE}/sitemaps/static.xml`,
    ...bounds.map((b) => `${SITE}/sitemaps/places-${b.lo}..${b.hi}.xml`),
    // Per-city air-quality (luftqualitaet) pages — same keyset ranges as the place chunks.
    ...bounds.map((b) => `${SITE}/sitemaps/air-quality-${b.lo}..${b.hi}.xml`),
  ];
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    files.map((f) => `<sitemap><loc>${f}</loc><lastmod>${lastmod}</lastmod></sitemap>`).join("\n") +
    `\n</sitemapindex>\n`;
  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
