// Same-origin proxy for the Historische Wetterdaten (/climate) view's ERA5
// archive requests. The archive is a DIFFERENT host/endpoint than the forecast
// API (archive-api.open-meteo.com), registered in _upstream's OM map +
// OM_CUSTOMER_HOST. /api/climate?lat&lon&start&end&set → the upstream daily
// payload (ArchiveResponse) for the lib/climate mapper. start/end are validated
// to YYYY-MM-DD within 1940-01-01..today; the daily var set is fixed server-side
// by `set` (full|temp) so the client can't inject params. Archive history is
// immutable, so it is cached HARD (24 h) and resiliently (stale-serve on a
// throttle) since these multi-decade pulls are heavy on the shared free tier.
import { withApiCounter } from "@/lib/api-stats";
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

async function __GET(req: Request): Promise<Response> {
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

  // ERA5 reanalysis of a FINISHED period never changes; only the most recent ~week can
  // still be backfilled (the archive lags ~5 days). So a range whose end is well in the
  // past is IMMUTABLE — cache it for MONTHS. This is what keeps the records, normals,
  // degree days and the 1960→ trend (all built from completed-range pulls) cached instead
  // of re-hitting the rate-limited archive; only ranges touching the last week stay short.
  const endTs = Date.parse(`${end}T00:00:00Z`);
  const FINAL_AFTER_MS = 8 * 24 * 60 * 60_000; // ERA5 ~5-day lag + margin
  const completed = Number.isFinite(endTs) && Date.now() - endTs > FINAL_AFTER_MS;
  const NINETY_DAYS = 90 * 24 * 60 * 60; // seconds
  const cacheControl = completed
    ? `public, max-age=${NINETY_DAYS}, s-maxage=${NINETY_DAYS}, immutable`
    : "public, max-age=86400, s-maxage=86400";
  // Completed ranges also get a long server-side positive cache (skip the upstream
  // entirely on a hit), so repeat briefs never re-pull a finished decade.
  return proxyJsonResilient(upstream, cacheControl, req.signal, completed ? NINETY_DAYS * 1000 : undefined);
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("climate", "GET", __GET);
