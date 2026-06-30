// Same-origin endpoint for the Travel explorer's "Nearby" tab. The worldwide
// distance scan (against the multi-MB WORLD_CITIES dataset) runs SERVER-SIDE here,
// so the browser never ships or scans the dataset. The client fetches the
// distance-sorted candidate list ONCE per location and slices it per radius with
// lib/nearby-slice (which carries no dataset). Cached hard at the edge — the
// candidate set for a coordinate only changes on a rebuild.
import { withApiCounter } from "@/lib/api-stats";
import { nearbyCandidates } from "@/lib/nearby";
import { finiteNum, jsonError } from "../../_upstream";

// Deterministic for a (lat, lon); the dataset only changes on rebuild — so cache
// long at the edge, briefly in the browser.
const CACHE = "public, max-age=600, s-maxage=86400, stale-while-revalidate=86400";

async function __GET(req: Request): Promise<Response> {
  const u = new URL(req.url);
  const lat = finiteNum(u.searchParams.get("lat"));
  const lon = finiteNum(u.searchParams.get("lon"));
  if (lat == null || lon == null || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return jsonError("bad_request", 400);
  }
  const candidates = nearbyCandidates(lat, lon);
  return Response.json({ candidates }, { headers: { "cache-control": CACHE } });
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("travel/nearby", "GET", __GET);
