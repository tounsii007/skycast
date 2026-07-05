// Travel-destination ranking by today's live weather. Prefers the Spring backend's
// typed /explore endpoint when configured (WEATHERVIO_BACKEND_ORIGIN), with a local
// Open-Meteo ranking (identical curated list + scoring) as the fallback — see lib/explore.
import { withApiCounter } from "@/lib/api-stats";
import { EXPLORE_CATEGORIES, rankDestinations, type ExploreCategory } from "@/lib/explore";

const BACKEND = process.env.WEATHERVIO_BACKEND_ORIGIN;
const CACHE = "public, max-age=900, s-maxage=1800, stale-while-revalidate=3600";

async function __GET(req: Request): Promise<Response> {
  const raw = (new URL(req.url).searchParams.get("category") ?? "cities").toLowerCase();
  const category: ExploreCategory = (EXPLORE_CATEGORIES as string[]).includes(raw)
    ? (raw as ExploreCategory)
    : "cities";

  if (BACKEND) {
    try {
      const res = await fetch(`${BACKEND}/api/v1/explore?category=${category}`, {
        signal: req.signal,
        next: { revalidate: 1800 },
      });
      if (res.ok) {
        const d = await res.json();
        if (Array.isArray(d) && d.length) {
          return Response.json({ category, destinations: d }, { headers: { "Cache-Control": CACHE } });
        }
      }
    } catch { /* fall through to the local Open-Meteo ranking */ }
  }

  const destinations = await rankDestinations(category);
  return Response.json({ category, destinations }, { headers: { "Cache-Control": CACHE } });
}

export const GET = withApiCounter("explore", "GET", __GET);
