import "server-only";
// SERVER-ONLY client for the Java backend's SEO/places tier (/api/v1/places/*). This is the
// PRIMARY source for every place/SEO query: city resolution, rankings, country/region hubs,
// distinct-place counts, geo-proximity and the sitemap path streams — all now computed in Java
// (JdbcTemplate over Postgres) instead of the ~2.3 GB in-memory world-places set or node-postgres.
//
// This is the SOLE data path for the SEO surface: lib/db/seo, lib/db/places and lib/seo/inventory
// call these and nothing else — there is no node-postgres fallback. Best-effort by design: every
// function returns null (or the caller degrades to []/not-found) on ANY failure — backend unset,
// unreachable, timeout, non-200. The ONE exception is resolveCity, the interactive city lookup:
// there "no answer" and "no such place" have opposite correct responses (5xx vs 404), so it runs
// STRICT and throws PlaceStoreUnavailableError instead of flattening both to null.
// The base URL is the SERVER-side origin WEATHERVIO_BACKEND_ORIGIN
// (e.g. http://api:8080), NOT the public NEXT_PUBLIC_ one — these calls never leave the private network.
import type { City } from "@/lib/world-cities";
import { INTERNAL_ACCEPT_HEADERS, INTERNAL_API_CONFIGURED } from "./internal-auth";
import { withDeadline } from "@/lib/server/deadline";

const BASE = (process.env.WEATHERVIO_BACKEND_ORIGIN ?? "").trim().replace(/\/+$/, "");
const PLACES = BASE && INTERNAL_API_CONFIGURED ? `${BASE}/api/v1/places` : "";
// Interactive reads (resolve, top-N, nearby, in-view) must stay snappy so a page never hangs.
// EXPORTED because the retry layer in lib/db/seo has to reason about it: its total budget is only
// meaningful if it knows what one attempt can cost at worst. Duplicating the number there would
// mean the budget silently stops matching the moment one of the two changes.
export const TIMEOUT_MS = 6000;
// How long the UNCACHED-first-response retry may be reused. Short on purpose: it exists because
// the first answer was an error, so nothing about it should stick.
const RETRY_REVALIDATE_S = 60;
// Whole-table SSG/sitemap aggregates (indexable count, chunk boundaries, path streams, country
// rollups) scan up to ~7.4M rows and legitimately take several seconds; they run under ISR
// (revalidate 86_400), not on the interactive path, so they get a generous ceiling. Without this
// the count/boundaries calls hit the 6s cap on a cold DB and the sitemap silently drops all city
// chunks (there is no node-postgres fallback to mask it any more).
const BULK_TIMEOUT_MS = 30_000;

// The JSON a place endpoint returns: the City fields PLUS the DB canonical slug + shadow flag
// (used by the front-end cityPath to pick the 2- vs 3-level URL without re-slugifying the name).
export interface PlaceJson extends City {
  slug?: string;
  shadowed?: boolean;
}
export interface ResolvedRegionJson {
  countryCode: string;
  countrySlug: string;
  regionSlug: string;
  regionName: string;
}
export interface ResolvedPlaceJson {
  lat: number;
  lon: number;
  name: string;
  countryCode: string;
  isCountry: boolean;
  slug: string;
  pop: number;
}
export interface CountryDetailJson {
  slug: string;
  name: string;
  cc: string;
  lat: number;
  lon: number;
}
export interface CityCursorJson {
  pop: number;
  id: number;
}
export interface CityPageJson {
  paths: string[];
  next: CityCursorJson | null;
}

type Query = Record<string, string | number | undefined | (string | number)[]>;

function qs(params?: Query): string {
  if (!params) return "";
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined) continue;
    if (Array.isArray(v)) for (const item of v) sp.append(k, String(item));
    else sp.append(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : "";
}

/** The place store could not ANSWER: timeout, connection failure, a 5xx, or no backend configured.
 *  This is emphatically NOT "no such place" — a 404 (how the resolve endpoints spell "not found")
 *  still returns null.
 *
 *  The distinction exists because collapsing the two is what turned a transient backend blip into
 *  a HARD 404 on live URLs. On 2026-08-18 a crawler surge saturated the frontend; `get()` returned
 *  null for every resolve, the city resolver read that as "place does not exist", spent ~20 s in
 *  its geocode recovery chain and then called notFound(). Googlebot was served 404 on 98 pages
 *  that exist — Exton/GB, Makilala/PH, Vatra Dornei/RO and 95 more, all present in the DB with
 *  real populations. A 404 tells Google to DROP the URL; a 5xx tells it to come back. Only the
 *  caller can pick the right one, and only if it is told which failure it hit. */
/** Statuscodes, die etwas ueber die ANFRAGE sagen und nichts ueber den Store.
 *
 *  404 ist die "kein solcher Ort"-Antwort der resolve-Endpunkte. 400 ebenso — nur eine Stufe
 *  frueher: die Segmente ergeben schon keinen Ortspfad. Genau das lieferte der Store fuer
 *  /weather/australia/sydney/_next/x.js, und weil hier nur die 404 stand, wurde daraus ein
 *  PlaceStoreUnavailableError und am Ende ein HTTP 500 (gemessen 29.08.2026). Ein 500 sagt einem
 *  Crawler "Serverproblem, komm wieder", ein 404 sagt "gibt es nicht" — fuer eine URL, die es
 *  nie geben wird, ist nur das zweite richtig.
 *
 *  Der Store ist in beiden Faellen kerngesund; er hat geantwortet. Nur 5xx, 429 und ein
 *  ausgebliebenes Antwortpaket duerfen als Stoerung gelten. */
const REQUEST_IS_WRONG = new Set([400, 404]);

export class PlaceStoreUnavailableError extends Error {
  constructor(readonly path: string, options?: { cause?: unknown }) {
    super(`place store unavailable: ${path}`, options);
    this.name = "PlaceStoreUnavailableError";
  }
}

/** GET a places endpoint, returning the parsed JSON, or null when the store answered but had
 *  nothing (404 / unparseable body).
 *
 *  `strict` picks what happens when a CONFIGURED store does not answer. Default false keeps the
 *  best-effort contract the bulk/sitemap/list callers rely on — they degrade to []/static
 *  snapshots, and a build-time outage must not fail the build (see countries-static.ts). The
 *  INTERACTIVE resolve path passes true: there a silent null becomes a 404 on a real page, so it
 *  must raise PlaceStoreUnavailableError and let the caller answer 5xx instead. */
async function get<T>(
  path: string,
  params?: Query,
  revalidate = 3600,
  timeoutMs = TIMEOUT_MS,
  strict = false,
): Promise<T | null> {
  // NO BACKEND CONFIGURED is a deployment mode, not an outage: local dev and the offline
  // `docker build` run this way on purpose and lean on the resolver's live-geocode fallback. Never
  // throw here — that would 5xx every city page on a laptop and break the build's prerender step.
  if (!PLACES) return null;
  let res: Response;
  try {
    // `withDeadline` UM das `fetch`, nicht nur ein Signal DARIN. `next: { revalidate }` macht aus
    // diesem `fetch` Nexts Ersatz, und der wartet zuerst auf `incrementalCache.lock` und
    // `incrementalCache.get` — ohne das Signal zu kennen — und stellt die Anfrage erst danach.
    // `TIMEOUT_MS` war damit eine Obergrenze fuer die Netzzeit und keine fuer den Aufruf; genau
    // dort hing am 08.10.2026 je Replica und je Pfad eine Route fest. Siehe lib/server/deadline.ts.
    res = await withDeadline(
      fetch(`${PLACES}${path}${qs(params)}`, {
        signal: AbortSignal.timeout(timeoutMs),
        headers: INTERNAL_ACCEPT_HEADERS,
        next: { revalidate },
      }),
      timeoutMs,
      `places${path}`,
    );
  } catch (e) {
    // Timeout (AbortSignal) or a transport error — the store never answered.
    if (strict) throw new PlaceStoreUnavailableError(path, { cause: e });
    return null;
  }
  if (!res.ok && !REQUEST_IS_WRONG.has(res.status)) {
    // NEXT CACHES FAILURES TOO. `next: { revalidate }` above stores whatever the store answered —
    // a 429 or 5xx included — and serves it for the full revalidate window WITHOUT asking again.
    // A transient burst (the rate limiter tripping while a fresh container warms up) therefore
    // does not heal on its own: it sticks. On 2026-08-24 that kept EVERY sitemap on HTTP 500 for
    // ten hours after a deploy, answering in 25 ms without one request reaching the store, until
    // the frontends were restarted. A 404 is a real answer and stays cached; anything else gets
    // one uncached retry, and THAT response is the one that counts.
    try {
      // A DIFFERENT cache key, not an uncached fetch. `cache: "no-store"` did the job for the
      // 429 — but it also opts the whole ROUTE into dynamic rendering, and that side effect was
      // live: /climate/<city> and /climate-risk/<city> answered
      // `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate` with no
      // `x-nextjs-cache` header at all (measured 25.08.2026). ISR was off for those families, so
      // every crawl and every visit re-rendered them from scratch — and, because Next emits no
      // ETag for a dynamic render, they also could not be answered with a 304 even though
      // deploy/nginx.conf deliberately lets the evergreen families carry a validator.
      //
      // `_retry` is ignored by Spring (unknown @RequestParam) and changes nothing about what the
      // store returns; it only makes this a distinct entry in Next's fetch cache, so the failed
      // first response cannot be reused. The short revalidate keeps a failed retry from being
      // pinned for the caller's full window — which is the property the 429 fix was after.
      res = await withDeadline(
        fetch(`${PLACES}${path}${qs(params)}${qs(params) ? "&" : "?"}_retry=1`, {
          signal: AbortSignal.timeout(timeoutMs),
          headers: INTERNAL_ACCEPT_HEADERS,
          next: { revalidate: RETRY_REVALIDATE_S },
        }),
        timeoutMs,
        `places${path}#retry`,
      );
    } catch (e) {
      if (strict) throw new PlaceStoreUnavailableError(path, { cause: e });
      return null;
    }
  }
  if (!res.ok) {
    // 404/400 sind Antworten ueber die Anfrage und bleiben auch strikt ein null (siehe
    // REQUEST_IS_WRONG); ein 5xx oder Proxy-Fehler heisst, der Store ist unwohl, und darf nicht
    // als leeres Ergebnis gelesen werden.
    if (strict && !REQUEST_IS_WRONG.has(res.status)) throw new PlaceStoreUnavailableError(`${path} → ${res.status}`);
    return null;
  }
  try {
    // Auch der Rumpf bekommt eine Frist. Bei einem `fetch` mit `revalidate` haengt der Rumpf an
    // einem `tee()` aus Nexts `createCachedDynamicResponse`, dessen zweiter Zweig in den Cache
    // geschrieben wird — es ist nicht mehr nur unser Socket, an dem dieser Lesevorgang haengt.
    return (await withDeadline(res.json(), timeoutMs, `places${path}#body`)) as T;
  } catch (e) {
    if (strict) throw new PlaceStoreUnavailableError(`${path} → unparseable body`, { cause: e });
    return null;
  }
}

// ── Resolution ────────────────────────────────────────────────────────────────
/** Resolve /weather or /compare path segments → a place, or null when the store says there is no
 *  such place. STRICT: an unreachable/slow/erroring store throws PlaceStoreUnavailableError rather
 *  than masquerading as "not found" — every per-city vertical turns a null here into notFound(). */
export function resolveCity(segments: string[]): Promise<PlaceJson | null> {
  return get<PlaceJson>("/resolve", { segments }, 3600, TIMEOUT_MS, true);
}

/** country slug → ISO code, or null. Mirrors countryCodeForSlug. */
export async function countryCodeForSlug(slug: string): Promise<string | null> {
  const r = await get<{ code: string }>("/country-code", { slug });
  return r?.code ?? null;
}

/** Loosely resolve a place slug (country-first, else city). Mirrors resolvePlaceLoose. */
export function resolvePlaceLoose(slug: string): Promise<ResolvedPlaceJson | null> {
  return get<ResolvedPlaceJson>("/resolve-place", { slug });
}

/** Resolve a country/region hub. Mirrors resolveRegion. */
export function resolveRegion(segments: string[]): Promise<ResolvedRegionJson | null> {
  return get<ResolvedRegionJson>("/region", { segments });
}

// ── Rankings ────────────────────────────────────────────────────────────────
export function topWorldCities(n: number): Promise<PlaceJson[] | null> {
  return get<PlaceJson[]>("/top-world", { n });
}
export function topCitiesOf(countryCode: string, n: number): Promise<PlaceJson[] | null> {
  return get<PlaceJson[]>("/top", { country: countryCode, n });
}
export function topEuropeCities(n: number): Promise<PlaceJson[] | null> {
  return get<PlaceJson[]>("/top-europe", { n });
}
/** The most-populous place of every country. Mirrors primaryCityPerCountry. */
export function primaryCityPerCountry(): Promise<PlaceJson[] | null> {
  return get<PlaceJson[]>("/primary-cities", undefined, 86_400, BULK_TIMEOUT_MS);
}

// ── Countries / regions / hubs ──────────────────────────────────────────────
export function allCountriesDetailed(): Promise<CountryDetailJson[] | null> {
  return get<CountryDetailJson[]>("/weather-countries", undefined, 86_400, BULK_TIMEOUT_MS);
}
export function allCountrySlugs(): Promise<string[] | null> {
  return get<string[]>("/country-slugs", undefined, 86_400, BULK_TIMEOUT_MS);
}
export function cityCounts(): Promise<Record<string, number> | null> {
  return get<Record<string, number>>("/city-counts", undefined, 86_400, BULK_TIMEOUT_MS);
}
export async function cityCountOf(countryCode: string): Promise<number | null> {
  const r = await get<{ count: number }>("/city-count", { country: countryCode }, 86_400);
  return r?.count ?? null;
}
export function regionsOf(countryCode: string, n = 24): Promise<Array<{ slug: string; name: string }> | null> {
  return get<Array<{ slug: string; name: string }>>("/regions", { country: countryCode, n }, 86_400);
}
export function citiesInRegion(countryCode: string, regionSlug: string, n: number): Promise<PlaceJson[] | null> {
  return get<PlaceJson[]>("/in-region", { country: countryCode, region: regionSlug, n });
}
export async function regionDisplayName(countryCode: string, regionSlug: string): Promise<string | null> {
  const r = await get<{ name: string }>("/region-name", { country: countryCode, region: regionSlug }, 86_400);
  return r?.name ?? null;
}

// ── Geo proximity ───────────────────────────────────────────────────────────
/** Nearest OTHER places. `minPop` asks the store for the nearest places WORTH LINKING rather than
 *  the nearest rows: inside a big city the closest hundred are its own quarters, all stored with
 *  population 0, and a caller that drops them (they render noindex) is left with nothing. */
export function nearbyCities(lat: number, lon: number, excludeName: string, n: number, minPop = 0): Promise<PlaceJson[] | null> {
  return get<PlaceJson[]>("/nearby", { lat, lon, name: excludeName, n, ...(minPop > 0 ? { minPop } : {}) });
}
export function nearestCityToCoord(lat: number, lon: number): Promise<PlaceJson | null> {
  return get<PlaceJson>("/nearest", { lat, lon });
}
export function nearestNamedPlace(lat: number, lon: number): Promise<PlaceJson | null> {
  return get<PlaceJson>("/nearest-named", { lat, lon });
}

// ── Sitemap path generators ─────────────────────────────────────────────────
// All whole-table scans → BULK_TIMEOUT_MS (a cold count/boundaries pass over ~7.4M rows can take
// several seconds; the interactive 6s cap would drop city chunks from the sitemap).
export function allRegionPaths(): Promise<string[] | null> {
  return get<string[]>("/region-paths", undefined, 86_400, BULK_TIMEOUT_MS);
}
/** Indexable region-hub paths (≥ minCities places, city-slug collisions excluded). Mirrors regionHubPaths. */
export function regionHubPaths(minCities: number): Promise<string[] | null> {
  return get<string[]>("/region-hub-paths", { minCities }, 86_400, BULK_TIMEOUT_MS);
}
export function topCityPaths(n: number): Promise<string[] | null> {
  return get<string[]>("/top-paths", { n }, 86_400, BULK_TIMEOUT_MS);
}
export function topCityParams(n: number): Promise<Array<{ country: string; city: string }> | null> {
  return get<Array<{ country: string; city: string }>>("/top-params", { n }, 86_400, BULK_TIMEOUT_MS);
}
/** `strict` asks for a PURE population floor (no admin-seat exemption) — the micro-niche sitemap
 *  families need it to match their page-level 300k gate. Omitted when false so an older backend,
 *  which ignores unknown params anyway, keeps serving the identical URL and cache key. */
export function cityPathsAbovePop(minPop: number, cap: number, strict = false): Promise<string[] | null> {
  return get<string[]>("/paths-above-pop", { minPop, cap, strict: strict ? 1 : undefined }, 86_400, BULK_TIMEOUT_MS);
}
export function shadowedCityPaths(minPop: number): Promise<string[] | null> {
  return get<string[]>("/shadowed-paths", { minPop }, 86_400, BULK_TIMEOUT_MS);
}
/** The api's city-sitemap count AND the population floor it applied to reach it. `minPop` is null
 *  from an api older than 1.3.2, which answered `{ count }` only. */
export async function sitemapCount(): Promise<{ count: number; minPop: number | null } | null> {
  const r = await get<{ count: number; minPop?: number }>("/sitemap/count", undefined, 86_400, BULK_TIMEOUT_MS);
  if (!r || typeof r.count !== "number") return null;
  return { count: r.count, minPop: typeof r.minPop === "number" ? r.minPop : null };
}
export async function indexableCityPathCount(): Promise<number | null> {
  return (await sitemapCount())?.count ?? null;
}
export function cityChunkBoundaries(chunkSize: number): Promise<CityCursorJson[] | null> {
  return get<CityCursorJson[]>("/sitemap/boundaries", { chunkSize }, 86_400, BULK_TIMEOUT_MS);
}
export async function cityChunkCount(chunkSize: number): Promise<number | null> {
  const r = await get<{ count: number }>("/sitemap/chunk-count", { chunkSize }, 86_400, BULK_TIMEOUT_MS);
  return r?.count ?? null;
}
export function indexableCityPathsAfter(
  cursor: CityCursorJson | null,
  limit: number,
): Promise<CityPageJson | null> {
  return get<CityPageJson>("/sitemap/paths", {
    limit,
    cursorPop: cursor?.pop,
    cursorId: cursor?.id,
  }, 86_400, BULK_TIMEOUT_MS);
}

// ── Map selection ────────────────────────────────────────────────────────────
export interface CountryAnchorJson {
  cc: string;
  lat: number;
  lon: number;
  pop: number;
}
/** Top-`cap` places in a bbox above `minPop` (map pills). Antimeridian-aware server-side. */
export function placesInView(
  s: number, n: number, w: number, e: number, minPop: number, cap: number,
): Promise<PlaceJson[] | null> {
  return get<PlaceJson[]>("/in-view", { s, n, w, e, minPop, cap }, 300);
}
/** Per-country map label anchors, pop-sorted. */
export function countryAnchors(): Promise<CountryAnchorJson[] | null> {
  return get<CountryAnchorJson[]>("/anchors", undefined, 86_400);
}

// ── SEO inventory (dashboard denominator) ─────────────────────────────────────
export interface CountryCoverageJson {
  total: number;
  top: Array<{ cc: string; slug: string; name: string; urls: number }>;
}
/** Top-N countries by indexable city count + distinct-country total. Mirrors lib/seo/inventory. */
export function countryCoverage(minPop: number, limit: number): Promise<CountryCoverageJson | null> {
  return get<CountryCoverageJson>("/country-coverage", { minPop, limit }, 86_400, BULK_TIMEOUT_MS);
}
