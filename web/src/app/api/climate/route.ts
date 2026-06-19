// Same-origin proxy for the Historische Wetterdaten (/climate) view's ERA5
// archive requests. The archive is a DIFFERENT host/endpoint than the forecast
// API (archive-api.open-meteo.com), registered in _upstream's OM map +
// OM_CUSTOMER_HOST. /api/climate?lat&lon&start&end&set → the upstream daily
// payload (ArchiveResponse) for the lib/climate mapper. start/end are validated
// to YYYY-MM-DD within 1940-01-01..today; the daily var set is fixed server-side
// by `set` (full|temp) so the client can't inject params. Archive history is
// immutable, so it is cached HARD (24 h) and resiliently (stale-serve on a
// throttle) since these multi-decade pulls are heavy on the shared free tier.
import { OM, clampLat, clampLon, jsonError, proxyJsonResilient } from "../_upstream";
import { climateQuery } from "@/lib/climate-fields";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Validate a YYYY-MM-DD date string within [1940-01-01, today]; null if invalid. */
function safeDate(raw: string | null): string | null {
  if (!raw || !DATE_RE.test(raw)) return null;
  const t = Date.parse(`${raw}T00:00:00Z`);
  if (!Number.isFinite(t)) return null;
  if (t < Date.parse("1940-01-01T00:00:00Z") || t > Date.now()) return null;
  return raw;
}

export async function GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const lat = clampLat(url.searchParams.get("lat"));
  const lon = clampLon(url.searchParams.get("lon"));
  if (lat == null || lon == null) return jsonError("bad_coords", 400);

  const start = safeDate(url.searchParams.get("start"));
  const end = safeDate(url.searchParams.get("end"));
  if (!start || !end || start > end) return jsonError("bad_range", 400);

  const set = url.searchParams.get("set") === "temp" ? "temp" : "full";

  const upstream =
    `${OM.archive}?latitude=${lat}&longitude=${lon}` +
    `&start_date=${start}&end_date=${end}` +
    climateQuery(set) +
    `&timezone=auto`;
  return proxyJsonResilient(upstream, "public, max-age=86400, s-maxage=86400", req.signal);
}
