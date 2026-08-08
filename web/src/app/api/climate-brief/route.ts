// Precomputed climate brief for the Historische Wetterdaten (/climate) view.
// /api/climate-brief?lat&lon&year → the climate brief + a `computedAt` timestamp. The
// heavy ERA5 pulls + maths run server-side (reusing the cached /api/climate proxy) and
// are memoized, so the client opens the view instantly. Two-phase for speed:
//   • ?part=core  → fast brief WITHOUT the slow 1960→ trend pull (trend null)
//   • ?part=trend → ONLY the warming trend (year-independent), fetched second
//   • (no part)   → the FULLY COMPUTED brief (back-compat)
import { withApiCounter } from "@/lib/api-stats";
import { getClimateBriefDirect, getClimateTrendBriefDirect } from "@/lib/climate-server";
import { ClimateFetchError } from "@/lib/climate";
import { clampLat, clampLon, jsonError } from "../_upstream";

async function __GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const lat = clampLat(url.searchParams.get("lat"));
  const lon = clampLon(url.searchParams.get("lon"));
  if (lat == null || lon == null) return jsonError("bad_coords", 400);

  // `refresh=1` (user pressed "recompute") bypasses the warm cache and is served
  // no-store so neither the browser nor a CDN hands back a stale copy.
  const force = url.searchParams.get("refresh") === "1";
  const part = url.searchParams.get("part");

  // Phase 2: just the (year-independent) warming trend, fetched separately so the core
  // brief renders first. Always 200 (trend may be null if the long pull throttled);
  // cached a week on the CDN since the trend only shifts when a year completes.
  if (part === "trend") {
    try {
      const tb = await getClimateTrendBriefDirect(lat, lon, req.signal, force);
      return Response.json(tb, {
        headers: { "Cache-Control": force ? "no-store" : "public, max-age=3600, s-maxage=604800, stale-while-revalidate=86400" },
      });
    } catch (e) {
      if (req.signal.aborted) return jsonError("aborted", 499);
      const msg = e instanceof ClimateFetchError && e.status === 429 ? "rate_limited" : "climate_trend_failed";
      return jsonError(msg, 502);
    }
  }

  // Reference year: baseline = year-10..year-1, and the ERA5 archive starts 1940,
  // so the earliest sensible reference year is 1950. Cap one year ahead of now.
  const year = Number(url.searchParams.get("year"));
  const maxYear = new Date().getUTCFullYear() + 1;
  if (!Number.isInteger(year) || year < 1950 || year > maxYear) return jsonError("bad_year", 400);

  try {
    const brief = await getClimateBriefDirect(lat, lon, year, req.signal, force, part === "core");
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

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("climate-brief", "GET", __GET);
