// Same-origin proxy for the MULTI-coordinate Open-Meteo calls (the country
// outlook grid + city pills). Coordinate lists are long, so this is a POST with
// a JSON body — it covers all three former direct callers:
//   • getGridSampleWithDaily        → { current: true, daily: true }
//   • getCurrentAndDailyForCoords   → { current: true, daily: true }
//   • getDailyForCoords             → { daily: true }            (current omitted)
//   • getGridSample / getCurrentForCoords → { current: true }   (daily omitted)
// The selected `current=` / `daily=` variable sets are FIXED here (chosen to be
// the superset each caller maps from), so a client can't inject arbitrary
// upstream params. The raw Open-Meteo array/object is returned verbatim, so the
// client mappers (which already handle both the single-object and array forms)
// are unchanged.
import { withApiCounter } from "@/lib/api-stats";
import { guardPaidRoute, readBodyCapped } from "@/lib/paid-guard";
import { CACHE, OM, jsonError, proxyJsonResilient } from "../_upstream";

// Bound the request so a huge coordinate list can't be used to hammer upstream
// (CWE-770). Open-Meteo itself caps multi-coordinate requests; this is the
// app's own guard well within that.
const MAX_COORDS = 400;
const MAX_BODY_BYTES = 32 * 1024;

// Fixed variable sets — the superset each client mapper reads from.
const CURRENT_VARS = "temperature_2m,wind_speed_10m,wind_direction_10m,weather_code,cloud_cover,is_day";
const DAILY_VARS = "temperature_2m_min,temperature_2m_max,weather_code,precipitation_probability_max,wind_speed_10m_max";

interface Body {
  lats?: unknown;
  lons?: unknown;
  current?: unknown;
  daily?: unknown;
  days?: unknown;
}

/** Coerce to a finite-number array; returns null if any element is non-finite. */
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
  // Use the declared length for early rejection and cap the bytes read from the stream.
  const declaredLen = Number(req.headers.get("content-length"));
  if (Number.isFinite(declaredLen) && declaredLen > MAX_BODY_BYTES) {
    return jsonError("payload_too_large", 413);
  }

  let body: Body;
  try {
    const raw = await readBodyCapped(req, MAX_BODY_BYTES);
    if (raw === null) return jsonError("payload_too_large", 413);
    body = JSON.parse(raw) as Body;
  } catch {
    return jsonError("bad_request", 400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return jsonError("bad_request", 400);

  const lats = numArray(body.lats);
  const lons = numArray(body.lons);
  if (!lats || !lons || lats.length === 0 || lats.length !== lons.length) {
    return jsonError("bad_coords", 400);
  }
  if (lats.length > MAX_COORDS) return jsonError("too_many_coords", 400);

  const wantCurrent = body.current === true;
  const wantDaily = body.daily === true;
  if (!wantCurrent && !wantDaily) return jsonError("nothing_requested", 400);
  const denied = await guardPaidRoute(req);
  if (denied) return denied;

  // Clamp days to a small sane window (defaults to 3, matching the callers).
  const daysRaw = typeof body.days === "number" ? body.days :
    typeof body.days === "string" && body.days.trim() ? Number(body.days) : NaN;
  const days = Number.isFinite(daysRaw) ? Math.max(1, Math.min(16, Math.round(daysRaw))) : 3;

  // Coordinates are formatted server-side to 3 decimals (same as the old client
  // code) so the upstream array stays index-aligned with the client's inputs.
  const latParam = lats.map((x) => Math.max(-90, Math.min(90, x)).toFixed(3)).join(",");
  const lonParam = lons.map((x) => Math.max(-180, Math.min(180, x)).toFixed(3)).join(",");

  let upstream = `${OM.forecast}?latitude=${latParam}&longitude=${lonParam}&timezone=auto`;
  if (wantCurrent) upstream += `&current=${CURRENT_VARS}`;
  if (wantDaily) upstream += `&daily=${DAILY_VARS}&forecast_days=${days}`;

  // Short cache; the grid is current-conditions data. POST responses are not
  // cached by Next/CDN, so the in-memory POSITIVE cache below is what makes repeat
  // visits fast. proxyJsonResilient also serves the last good grid for these coords
  // if Open-Meteo is throttling, so the outlook heatmap + city pills degrade to
  // slightly-stale data instead of a hard error.
  //
  // 10-min positive TTL: the outlook grid + map IDW field are slow-changing overview
  // data whose coordinates are deterministic per country/view, so the SAME upstream
  // URL repeats on every visit. Serving it from server memory turns the ~n×n grid
  // (the heaviest, 429-prone call) into an instant cache hit on repeat loads.
  const GRID_POSITIVE_TTL_MS = 10 * 60 * 1000;
  return proxyJsonResilient(upstream, CACHE.WEATHER, req.signal, GRID_POSITIVE_TTL_MS);
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const POST = withApiCounter("grid", "POST", __POST);
