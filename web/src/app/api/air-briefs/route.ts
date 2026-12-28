// Same-origin BATCHED air-quality brief (US AQI + peak pollen) for a coordinate list —
// the AQI/pollen "worldwide" strip reshuffles ~12 destinations on every page load and needs
// their scores client-side. POST { lats:[], lons:[] } → one Open-Meteo multi-coordinate call
// (via getAirBriefs) → index-aligned (AirBrief | null)[]. Mirrors /api/briefs' guards
// (MAX_COORDS / MAX_BODY_BYTES, CWE-770/1284; fixed variable set, no client param injection).
import { withApiCounter } from "@/lib/api-stats";
import { jsonError } from "../_upstream";
import { guardPaidRoute, readBodyCapped } from "@/lib/paid-guard";
import { getAirBriefs } from "@/lib/forecast-server";

const MAX_COORDS = 100;
const MAX_BODY_BYTES = 16 * 1024;

interface Body {
  lats?: unknown;
  lons?: unknown;
}

function numArray(v: unknown): number[] | null {
  if (!Array.isArray(v)) return null;
  const out: number[] = [];
  for (const x of v) {
    if (typeof x !== "number" && (typeof x !== "string" || !x.trim())) return null;
    const n = typeof x === "number" ? x : Number(x);
    if (!Number.isFinite(n)) return null;
    out.push(n);
  }
  return out;
}

async function __POST(req: Request): Promise<Response> {
  // Denial-of-wallet gate (paid Open-Meteo upstream when OPEN_METEO_API_KEY is set).
  const denied = await guardPaidRoute(req);
  if (denied) return denied;

  const declaredLen = Number(req.headers.get("content-length"));
  if (Number.isFinite(declaredLen) && declaredLen > MAX_BODY_BYTES) return jsonError("payload_too_large", 413);
  // Streaming cap so a chunked (Content-Length-less) body can't bypass the header check.
  const raw = await readBodyCapped(req, MAX_BODY_BYTES);
  if (raw === null) return jsonError("payload_too_large", 413);

  let body: Body;
  try {
    body = JSON.parse(raw) as Body;
  } catch {
    return jsonError("bad_request", 400);
  }
  if (!body || typeof body !== "object") return jsonError("bad_request", 400);
  const lats = numArray(body.lats);
  const lons = numArray(body.lons);
  if (!lats || !lons || lats.length === 0 || lats.length !== lons.length) return jsonError("bad_coords", 400);
  if (lats.length > MAX_COORDS) return jsonError("too_many_coords", 400);

  const points = lats.map((lat, i) => ({
    lat: Math.max(-90, Math.min(90, lat)),
    lon: Math.max(-180, Math.min(180, lons[i])),
  }));
  try {
    const briefs = await getAirBriefs(points);
    return new Response(JSON.stringify(briefs), {
      status: 200,
      headers: { "content-type": "application/json", "cache-control": "public, max-age=300" },
    });
  } catch {
    return jsonError("upstream_error", 502);
  }
}

export const POST = withApiCounter("air-briefs", "POST", __POST);
