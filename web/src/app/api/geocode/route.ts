// Same-origin place search. PRIMARY source is the local place DB via the Java backend
// (/api/v1/geocode) — millions of places, no rate limit. The free Open-Meteo geocoder is only a
// FALLBACK for when the backend is unavailable: on its own it 429s hard without a paid key, which
// is exactly what made the search box return "no place found" for even Cologne / Mahdia / Köln.
// The backend response (GeoPlace[]) is mapped to the Open-Meteo `{results:[…]}` shape so the client
// mapper (lib/open-meteo geocode()) stays unchanged. Cached ~1h (place coordinates are static).
// Every path — backend, fallback, and the alias merge — ranks its rows by the same effective
// population (see ADMIN_POP_FLOOR), so which source answered can never change which city leads.
import { withApiCounter } from "@/lib/api-stats";
import { OM, jsonError, proxyJson, safeLang } from "../_upstream";
import { INTERNAL_ACCEPT_HEADERS, INTERNAL_API_CONFIGURED } from "@/lib/api/internal-auth";
import { geoQueryAliases } from "@/lib/geo-query-alias";

const MAX_Q = 120; // cap the query length (CWE-1284) before any upstream work.
const CACHE_1H = "public, max-age=3600, s-maxage=3600";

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

// GeoNames stores a great many administrative seats with population 0 (missing data): 7437 PPLA3,
// 4540 PPLA2, 69 PPLA, 2 PPLC. Sorted purely by population they sink BELOW a same-named hamlet that
// happens to carry a number — searching "Marburg" returned the 885-person hamlet in Queensland
// above the German university city (a Kreisstadt of ~76k, stored as population 0). When a row has no
// population we therefore impute an importance floor from its feature code — an administrative seat
// is almost always the place a searcher means — used ONLY for ranking. Rows that DO carry a
// population keep it unchanged, so a genuine town is never demoted by this.
const ADMIN_POP_FLOOR: Record<string, number> = {
  PPLC: 1_000_000, // national capital
  PPLG: 50_000, // seat of government
  PPLA: 100_000, // first-order admin seat (state / region capital)
  PPLA2: 20_000, // second-order admin seat (district / county seat)
  PPLA3: 8_000, // third-order admin seat
  PPLA4: 3_000, // fourth-order admin seat
};

/** Effective population used for ranking: the real population, or an admin-seat importance floor
 *  when the population is 0/missing (see ADMIN_POP_FLOOR). */
function rankPop(p: BackendGeo): number {
  const pop = p.population ?? 0;
  if (pop > 0) return pop;
  return (p.featureCode && ADMIN_POP_FLOOR[p.featureCode]) || 0;
}

/** Stable re-rank of the backend geocoder rows by effective population. The backend already orders
 *  by population; this is a no-op for rows with a real population (stable tie-break on original
 *  index preserves that order) and only lifts population-0 administrative seats to where their
 *  imputed importance puts them. Pure + exported for the unit test. */
export function rankBackendGeo(rows: BackendGeo[]): BackendGeo[] {
  return rows
    .map((p, i) => ({ p, i }))
    .sort((a, b) => rankPop(b.p) - rankPop(a.p) || a.i - b.i)
    .map((x) => x.p);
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

/** Raw rows from the DB-backed backend geocoder, or null to fall through to Open-Meteo
 *  (backend unset/unreachable/non-200, non-array body, or a query it would reject). An EMPTY
 *  array is a valid answer (genuinely no match) and is NOT a fall-through — the Open-Meteo
 *  geocoder shares the same GeoNames-derived data, so asking it again only spends rate limit. */
async function backendRows(q: string, lang: string, signal?: AbortSignal): Promise<BackendGeo[] | null> {
  if (!BACKEND || !INTERNAL_API_CONFIGURED || !BACKEND_Q.test(q)) return null;
  try {
    // `lang` reaches the backend (and its upstream) because a row's REGION name is only ever
    // what the geocoder returned — the client localizes the COUNTRY from its ISO code, but has
    // no table for "Land Berlin" / "Bayern". Dropping it here is what left the region English.
    const r = await fetch(`${BACKEND}/api/v1/geocode?q=${encodeURIComponent(q)}&lang=${encodeURIComponent(lang)}`, {
      headers: INTERNAL_ACCEPT_HEADERS,
      signal,
    });
    if (!r.ok) return null;
    const body = (await r.json()) as unknown;
    return Array.isArray(body) ? (body as BackendGeo[]) : null;
  } catch {
    return null; // network/abort/parse — fall through to the fallback
  }
}

/** An Open-Meteo geocoding row, in the snake_case shape the client mapper reads. */
type OmResult = ReturnType<typeof toOmResult>;

/** Identity of a place across two result sets: its geoname id when present, else its
 *  coordinate. Two lookups for the same city ("Rome" and "Roma") return the SAME row, and
 *  it must appear once. */
function placeKey(r: OmResult): string {
  return r.id != null ? `id:${r.id}` : `at:${r.latitude?.toFixed(4)},${r.longitude?.toFixed(4)}`;
}

/** Effective population of an Open-Meteo row — same admin-seat floor as {@link rankPop}. */
function rankPopOm(r: OmResult): number {
  const pop = r.population ?? 0;
  if (pop > 0) return pop;
  return (r.feature_code && ADMIN_POP_FLOOR[r.feature_code]) || 0;
}

/**
 * Merge the result sets of the alias lookups and the user's own words into one list.
 *
 * Ranked by effective population rather than concatenated, because concatenation would only
 * move the problem: putting the alias hits first would bury a good literal match, putting them
 * last would leave Rome below a Lesotho village. Population is what actually separates
 * "the city they meant" from "a hamlet that shares the spelling" — Rome 2.7 M vs Roma/LS 14 k.
 * Also used with a single set, to rank the plain Open-Meteo fallback by the same rule the
 * backend path uses — see the note at the fallback call site.
 */
function mergeRanked(sets: OmResult[][], count: number): OmResult[] {
  const seen = new Set<string>();
  const merged: OmResult[] = [];
  for (const set of sets) {
    for (const row of set) {
      const key = placeKey(row);
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(row);
    }
  }
  return merged
    .map((r, i) => ({ r, i }))
    .sort((a, b) => rankPopOm(b.r) - rankPopOm(a.r) || a.i - b.i)
    .map((x) => x.r)
    .slice(0, count);
}

/** One Open-Meteo lookup, parsed. Returns [] on any upstream failure so a broken alias lookup
 *  can never take down the user's own query — the merged path degrades to whichever half worked. */
async function omRows(q: string, count: number, lang: string, signal?: AbortSignal): Promise<OmResult[]> {
  const upstream =
    `${OM.geocode}?name=${encodeURIComponent(q)}&count=${count}` +
    `&language=${encodeURIComponent(lang)}&format=json`;
  const res = await proxyJson(upstream, CACHE_1H, signal);
  if (!res.ok) return [];
  try {
    const body = (await res.json()) as { results?: OmResult[] };
    return Array.isArray(body.results) ? body.results : [];
  } catch {
    return [];
  }
}

/** Rows for ONE query string, backend-first with the Open-Meteo fallback — the same precedence
 *  the single-query path uses, applied per lookup so an alias never silently changes source. */
async function rowsFor(q: string, count: number, lang: string, signal?: AbortSignal): Promise<OmResult[]> {
  const backend = await backendRows(q, lang, signal);
  if (backend) return backend.map(toOmResult);
  return omRows(q, count, lang, signal);
}

async function __GET(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  if (q.length < 2) return jsonError("query_too_short", 400);
  if (q.length > MAX_Q) return jsonError("query_too_long", 400);
  const lang = safeLang(url.searchParams.get("lang"));
  // The country-scoped city search asks for many more than 10, because it filters the results
  // down to ONE country afterwards; keep honoring an explicit count here.
  const countParam = url.searchParams.get("count");
  const countRaw = countParam != null ? Number(countParam) : NaN;
  const count = Number.isFinite(countRaw) && countRaw >= 1 ? Math.min(100, Math.round(countRaw)) : 10;

  // The user may have typed their OWN language's name for a foreign city ("Roma", "Firenze",
  // "東京", "Москва"). The upstream geocoder matches on the `name` column alone, so those either
  // find the wrong place or nothing at all — ask for the canonical spelling too and merge.
  const aliases = geoQueryAliases(q);
  if (aliases.length > 0) {
    const sets = await Promise.all(
      [...aliases, q].map((term) => rowsFor(term, count, lang, req.signal)),
    );
    return Response.json({ results: mergeRanked(sets, count) }, { headers: { "cache-control": CACHE_1H } });
  }

  // PRIMARY: the local place DB (no rate limit). Only when it is unavailable do we hit Open-Meteo.
  const backend = await backendRows(q, lang, req.signal);
  if (backend) {
    return Response.json(
      { results: rankBackendGeo(backend).map(toOmResult) },
      { headers: { "cache-control": CACHE_1H } },
    );
  }

  // FALLBACK: Open-Meteo geocoding (free tier — rate-limited; used only if the backend is down).
  const upstream =
    `${OM.geocode}?name=${encodeURIComponent(q)}&count=${count}` +
    `&language=${encodeURIComponent(lang)}&format=json`;
  const res = await proxyJson(upstream, CACHE_1H, req.signal);
  // 429 / 502 / 504 pass through untouched — the client's backoff depends on the status.
  if (!res.ok) return res;
  // Ranked with the SAME rule as the backend and the merged path. The fallback used to hand
  // back the upstream order as-is, so the moment the backend went down the search regressed to
  // the pre-ADMIN_POP_FLOOR behaviour ("Marburg" → the 885-person Queensland hamlet above the
  // German Kreisstadt, which is stored with population 0). One ranking rule, all three paths.
  // The body is otherwise preserved field for field, so the client mapper is unaffected.
  const text = await res.text();
  try {
    const body = JSON.parse(text) as { results?: OmResult[] };
    if (Array.isArray(body.results)) {
      return Response.json(
        { ...body, results: mergeRanked([body.results], count) },
        { headers: { "cache-control": CACHE_1H } },
      );
    }
  } catch {
    /* not the shape we expect — hand the upstream body back unchanged */
  }
  return new Response(text, {
    status: 200,
    headers: { "content-type": "application/json", "cache-control": CACHE_1H },
  });
}

// API call counters (per endpoint + method) — see src/lib/api-stats.ts
export const GET = withApiCounter("geocode", "GET", __GET);
