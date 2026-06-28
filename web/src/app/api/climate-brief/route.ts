// Precomputed climate brief for the Historische Wetterdaten (/climate) view.
// /api/climate-brief?lat&lon&year → the FULLY COMPUTED brief (normals, anomaly,
// records, degree/threshold days, trend) + a `computedAt` timestamp. The heavy
// 3-pull + maths runs server-side (reusing the cached /api/climate proxy) and is
// memoized per (coord, year), so the client opens the view instantly instead of
// fetching three multi-decade archives and computing in the browser.
import { getClimateBrief } from "@/lib/climate-server";
import { ClimateFetchError } from "@/lib/climate";
import { clampLat, clampLon, jsonError } from "../_upstream";

export async function GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const lat = clampLat(url.searchParams.get("lat"));
  const lon = clampLon(url.searchParams.get("lon"));
  if (lat == null || lon == null) return jsonError("bad_coords", 400);

  // Reference year: baseline = year-10..year-1, and the ERA5 archive starts 1940,
  // so the earliest sensible reference year is 1950. Cap one year ahead of now.
  const year = Number(url.searchParams.get("year"));
  const maxYear = new Date().getUTCFullYear() + 1;
  if (!Number.isInteger(year) || year < 1950 || year > maxYear) return jsonError("bad_year", 400);

  // `refresh=1` (user pressed "recompute") bypasses the warm cache and is served
  // no-store so neither the browser nor a CDN hands back a stale copy.
  const force = url.searchParams.get("refresh") === "1";

  try {
    const brief = await getClimateBrief(url.origin, lat, lon, year, req.signal, force);
    // Past reference years are immutable (a finished year's ERA5 reanalysis never
    // changes) → cache them aggressively on the CDN so they never re-hit the
    // rate-limited archive. The current/future year keeps a short window.
    const isPast = year < new Date().getUTCFullYear();
    const cacheControl = force
      ? "no-store"
      : isPast
        ? "public, max-age=86400, s-maxage=31536000, immutable"
        : "public, max-age=120, s-maxage=1800, stale-while-revalidate=86400";
    return Response.json(brief, { headers: { "Cache-Control": cacheControl } });
  } catch (e) {
    if (req.signal.aborted) return jsonError("aborted", 499);
    const msg = e instanceof ClimateFetchError && e.status === 429 ? "rate_limited" : "climate_brief_failed";
    return jsonError(msg, 502);
  }
}
