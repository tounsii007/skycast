// Same-origin proxy for the BATCHED Open-Meteo "current brief" — the Travel
// Explorer ranks 100+ destinations per category, so doing one /api/brief GET per
// city would be one upstream request per city (instant 429). This route accepts a
// coordinate list (POST { lats:[], lons:[] }) and calls Open-Meteo ONCE with the
// multi-coordinate current+daily variable set a CurrentBrief needs, returning the
// index-aligned array verbatim. Consumed by getBriefsForCoords (open-meteo.ts).
//
// Mirrors /api/grid: long coordinate lists → POST body, FIXED variable sets (a
// client can't inject upstream params), coordinate clamping, the MAX_COORDS /
// MAX_BODY_BYTES guards (CWE-770/1284), and proxyJson's 429/502/504 passthrough.
// The variable set matches /api/brief exactly so the same client mapper applies.
import { withApiCounter } from "@/lib/api-stats";
import { CACHE, OM, jsonError, proxyJsonResilient } from "../_upstream";
import { fetchMetNoBriefs, MetNoUpstreamError } from "../_metno";
import { guardPaidRoute, readBodyCapped } from "@/lib/paid-guard";
import { BRIEF_CURRENT_VARS as CURRENT_VARS, BRIEF_DAILY_VARS as DAILY_VARS } from "@/lib/open-meteo-fields";

// MET Norway has no batch API, so the cold-throttle fallback is fetched per point
// for only a small, concurrency-limited prefix of the list (enough to populate
// the Travel ranking without abusing met.no's fair-use).
const METNO_FALLBACK_MAX = 12;
const METNO_FALLBACK_CONCURRENCY = 4;

// Bound the request so a huge coordinate list can't hammer upstream (CWE-770).
// 400 comfortably covers every category list (each ~100–130 destinations) in a
// single call, and stays within Open-Meteo's own multi-coordinate cap.
const MAX_COORDS = 400;
const MAX_BODY_BYTES = 32 * 1024;

// Fixed variable sets (imported above) — the exact superset getCurrentBrief's
// mapper reads (current.* + daily.*[0]). Shared with /api/brief + getBriefsDirect.

interface Body {
  lats?: unknown;
  lons?: unknown;
}

/** Coerce to a finite-number array; returns null if any element is non-finite. */
function numArray(v: unknown): number[] | null {
  if (!Array.isArray(v)) return null;
  const out: number[] = [];
  for (const x of v) {
    const n = typeof x === "number" ? x : Number(x);
    if (!Number.isFinite(n)) return null;
    out.push(n);
  }
  return out;
}

async function __POST(req: Request): Promise<Response> {
  // Denial-of-wallet gate: same-origin + per-IP + opt-in global/daily spend caps.
  // The upstream is the PAID Open-Meteo host when OPEN_METEO_API_KEY is set, and
  // random coordinates miss the cache, so an unthrottled flood would run up spend.
  const denied = await guardPaidRoute(req);
  if (denied) return denied;

  // Reject oversized bodies up front via content-length (CWE-1284/770), then read the
  // body with a hard streaming cap so a chunked request (no Content-Length) can't slip
  // an unbounded body past the header check.
  const declaredLen = Number(req.headers.get("content-length"));
  if (Number.isFinite(declaredLen) && declaredLen > MAX_BODY_BYTES) {
    return jsonError("payload_too_large", 413);
  }
  const raw = await readBodyCapped(req, MAX_BODY_BYTES);
  if (raw === null) return jsonError("payload_too_large", 413);

  let body: Body;
  try {
    body = JSON.parse(raw) as Body;
  } catch {
    return jsonError("bad_request", 400);
  }

  const lats = numArray(body.lats);
  const lons = numArray(body.lons);
  if (!lats || !lons || lats.length === 0 || lats.length !== lons.length) {
    return jsonError("bad_coords", 400);
  }
  if (lats.length > MAX_COORDS) return jsonError("too_many_coords", 400);

  // Coordinates formatted server-side to 3 decimals (matching /api/grid) so the
  // upstream array stays index-aligned with the client's inputs.
  const latParam = lats.map((x) => Math.max(-90, Math.min(90, x)).toFixed(3)).join(",");
  const lonParam = lons.map((x) => Math.max(-180, Math.min(180, x)).toFixed(3)).join(",");

  const upstream =
    `${OM.forecast}?latitude=${latParam}&longitude=${lonParam}` +
    `&current=${CURRENT_VARS}` +
    `&daily=${DAILY_VARS}` +
    `&timezone=auto&forecast_days=1`;

  // Short cache; this is current-conditions data. Mirrors /api/grid + /api/brief.
  // Resilient: on an Open-Meteo throttle the last good briefs for these coords are
  // served (slightly stale) so the Travel ranking + city temps don't error out.
  const res = await proxyJsonResilient(upstream, CACHE.WEATHER, req.signal);
  if (res.ok) return res; // 200 = live OR a fresh-enough stale cache hit

  // Cold cache + Open-Meteo throttled/erroring → the Travel ranking would be
  // empty ("no cities"). Fall back to a small, concurrency-limited MET Norway
  // prefix so cities still appear (ranked on real, if slightly coarser, weather).
  if (res.status === 429 || res.status >= 500) {
    try {
      // Thread each destination's real IANA zone into the fallback: met.no
      // carries none, so without it the brief is stamped with a longitude-
      // derived Etc/GMT offset (no DST — Valencia/Porto read an hour off).
      // Dynamic import: air-cached pulls the forecast-server chain, which the
      // hot path must not pay for; only this cold fallback resolves zones,
      // and only for the prefix fetchMetNoBriefs will actually fetch. Any
      // failure leaves that entry undefined → the old offset estimate.
      const tzs = await import("@/lib/seo/air-cached")
        .then(({ timezoneForCoords }) =>
          Promise.all(
            lats.slice(0, METNO_FALLBACK_MAX).map(async (lat, i) => {
              try {
                return await timezoneForCoords(lat, lons[i]);
              } catch {
                return undefined;
              }
            }),
          ),
        )
        .catch(() => undefined); // zone lookup must never sink the fallback itself
      const briefs = await fetchMetNoBriefs(
        lats,
        lons,
        METNO_FALLBACK_MAX,
        METNO_FALLBACK_CONCURRENCY,
        req.signal,
        tzs,
      );
      if (briefs.length > 0) {
        return new Response(JSON.stringify(briefs), {
          status: 200,
          headers: {
            "content-type": "application/json",
            "cache-control": "public, max-age=60",
            "x-briefs-source": "metno",
          },
        });
      }
    } catch (error) {
      if (error instanceof MetNoUpstreamError && error.status === 429) {
        const retryAfter = error.retryAfter ?? res.headers.get("retry-after");
        return Response.json({ error: "rate_limited" }, {
          status: 429,
          headers: { "cache-control": "no-store", ...(retryAfter ? { "retry-after": retryAfter } : {}) },
        });
      }
    }
  }
  return res;
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const POST = withApiCounter("briefs", "POST", __POST);
