// Same-origin place search. PRIMARY source is the local place DB via the Java backend
// (/api/v1/geocode) — millions of places, no rate limit. The free Open-Meteo geocoder is only a
// FALLBACK for when the backend is unavailable: on its own it 429s hard without a paid key, which
// is exactly what made the search box return "no place found" for even Cologne / Mahdia / Köln.
// The backend response (GeoPlace[]) is mapped to the Open-Meteo `{results:[…]}` shape so the client
// mapper (lib/open-meteo geocode()) stays unchanged. Cached ~1h (place coordinates are static).
import { withApiCounter } from "@/lib/api-stats";
import { OM, jsonError, proxyJson, safeLang } from "../_upstream";
import { INTERNAL_ACCEPT_HEADERS, INTERNAL_API_CONFIGURED } from "@/lib/api/internal-auth";

const MAX_Q = 120; // cap the query length (CWE-1284) before any upstream work.

const BACKEND = (process.env.WEATHERVIO_BACKEND_ORIGIN ?? "").trim().replace(/\/+$/, "");
// The backend validates q against this set (letters, combining marks, space and . , ' -); a query
// with any other character 400s there, so we let the Open-Meteo fallback handle those instead.
const BACKEND_Q = /^[\p{L}\p{M} .,'-]{1,64}$/u;

interface BackendGeo {
  id?: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  countryCode?: string;
  admin1?: string;
  timezone?: string;
  population?: number;
  featureCode?: string;
}

/** Backend GeoPlace (camelCase) → Open-Meteo geocoding result (snake_case, what mapGeo reads). */
function toOmResult(p: BackendGeo) {
  return {
    id: p.id,
    name: p.name,
    latitude: p.latitude,
    longitude: p.longitude,
    country: p.country,
    country_code: p.countryCode,
    admin1: p.admin1,
    timezone: p.timezone,
    population: p.population,
    feature_code: p.featureCode,
  };
}

/** Try the DB-backed backend geocoder. Returns a mapped Response, or null to fall through to
 *  Open-Meteo (backend unset/unreachable/non-200, non-array body, or a query it would reject). */
async function fromBackend(q: string, signal?: AbortSignal): Promise<Response | null> {
  if (!BACKEND || !INTERNAL_API_CONFIGURED || !BACKEND_Q.test(q)) return null;
  try {
    const r = await fetch(`${BACKEND}/api/v1/geocode?q=${encodeURIComponent(q)}`, {
      headers: INTERNAL_ACCEPT_HEADERS,
      signal,
    });
    if (!r.ok) return null;
    const body = (await r.json()) as unknown;
    if (!Array.isArray(body)) return null;
    // An empty array is a VALID answer (genuinely no match) — return it rather than falling back to
    // the rate-limited Open-Meteo geocoder, which shares the same GeoNames-derived data anyway.
    return Response.json(
      { results: (body as BackendGeo[]).map(toOmResult) },
      { headers: { "cache-control": "public, max-age=3600, s-maxage=3600" } },
    );
  } catch {
    return null; // network/abort/parse — fall through to the fallback
  }
}

async function __GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  if (q.length < 2) return jsonError("query_too_short", 400);
  if (q.length > MAX_Q) return jsonError("query_too_long", 400);
  const lang = safeLang(url.searchParams.get("lang"));

  // PRIMARY: the local place DB (no rate limit). Only when it is unavailable do we hit Open-Meteo.
  const backend = await fromBackend(q, req.signal);
  if (backend) return backend;

  // FALLBACK: Open-Meteo geocoding (free tier — rate-limited; used only if the backend is down).
  // The country-scoped city search asks for many more than 10, because it filters the results down
  // to ONE country afterwards; keep honoring an explicit count here.
  const countParam = url.searchParams.get("count");
  const countRaw = countParam != null ? Number(countParam) : NaN;
  const count = Number.isFinite(countRaw) && countRaw >= 1 ? Math.min(100, Math.round(countRaw)) : 10;
  const upstream =
    `${OM.geocode}?name=${encodeURIComponent(q)}&count=${count}` +
    `&language=${encodeURIComponent(lang)}&format=json`;
  return proxyJson(upstream, "public, max-age=3600, s-maxage=3600", req.signal);
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("geocode", "GET", __GET);
