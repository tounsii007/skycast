// Same-origin endpoint for the map's in-view city selection. The bbox + zoom →
// top-N populated places query runs SERVER-SIDE against Postgres (the indexed
// `places` table), so the browser never ships or scans the dataset and the server
// holds none of it in RAM. Cached hard at the edge (data changes only on reload).
import { withApiCounter } from "@/lib/api-stats";
import { selectPlacesInView } from "@/lib/db/places";
import type { MapBBox } from "@/lib/map-common";
import { finiteNum, jsonError } from "../../_upstream";

// Selection is deterministic for a (bbox, zoom, cap) and the dataset only changes
// on a rebuild — so cache long at the edge, briefly in the browser.
const CACHE = "public, max-age=600, s-maxage=86400, stale-while-revalidate=86400";

// Upper bound on returned cities (covers both the pill cap and the label cap),
// so a crafted ?cap can't ask the server for an unbounded payload.
const MAX_CAP = 200;

async function __GET(req: Request): Promise<Response> {
  const u = new URL(req.url);
  const w = finiteNum(u.searchParams.get("w"));
  const s = finiteNum(u.searchParams.get("s"));
  const e = finiteNum(u.searchParams.get("e"));
  const n = finiteNum(u.searchParams.get("n"));
  const z = finiteNum(u.searchParams.get("z"));
  if (w == null || s == null || e == null || n == null || z == null) {
    return jsonError("bad_request", 400);
  }
  const capRaw = finiteNum(u.searchParams.get("cap"));
  const cap = Math.max(1, Math.min(MAX_CAP, Math.round(capRaw ?? 60)));

  const bbox: MapBBox = { w, s, e, n };
  try {
    const cities = await selectPlacesInView(bbox, z, cap);
    return Response.json({ cities }, { headers: { "cache-control": CACHE } });
  } catch (err) {
    console.error("[/api/map/places] db error:", (err as Error).message);
    return jsonError("db_unavailable", 503);
  }
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("map/places", "GET", __GET);
