// Same-origin endpoint for the map's in-view city selection. The bbox + zoom →
// top-N populated cities query runs SERVER-SIDE over the worldwide dataset
// (lib/map-cities), so the browser never ships or scans the ~19 k-entry array.
// Purely a function of the query string (no upstream call), so it caches hard.
import { selectCitiesInView, type MapBBox } from "@/lib/map-cities";
import { finiteNum, jsonError } from "../../_upstream";

// Selection is deterministic for a (bbox, zoom, cap) and the dataset only changes
// on a rebuild — so cache long at the edge, briefly in the browser.
const CACHE = "public, max-age=600, s-maxage=86400, stale-while-revalidate=86400";

// Upper bound on returned cities (covers both the pill cap and the label cap),
// so a crafted ?cap can't ask the server for an unbounded payload.
const MAX_CAP = 200;

export async function GET(req: Request): Promise<Response> {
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
  const cities = selectCitiesInView(bbox, z, cap);
  return Response.json({ cities }, { headers: { "cache-control": CACHE } });
}
