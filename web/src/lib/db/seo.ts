import "server-only";
import { CITY_SITEMAP_CAP } from "@/lib/seo/search-surface";
import { SHADOWED_TWIN_MIN_POP } from "@/lib/seo/robots";
// SEO data access — async reads over the Java places tier (/api/v1/places/*), which queries the
// Postgres places/countries/regions/place_aliases tables server-side. Lets the SEO surface (sitemap,
// city pages, compare, hubs) scale to ~5M places without shipping/parsing a giant file, holding
// 1.3M objects in every server instance, OR opening a Postgres connection from Next.js.
//
// JAVA-ONLY: every function below calls the Java backend and nothing else — there is no node-postgres
// fallback. Semantics mirror the Java SeoService/PlaceRepository (which mirror the old locations.ts):
// most-populous wins a same-name collision (is_shadowed marks the non-primary twin), exonyms via
// place_aliases, region disambiguation via region_slug. On a backend outage, list reads degrade to
// empty and resolutions to null (a not-found), rather than reaching a database.
import { countrySlugFromCode } from "@/lib/slug";
import { countryCcFromSlug } from "@/lib/seo/country-slug";
import { cityPath, PRIMARY_CITY_MIN_POP } from "@/lib/seo/place-format";
import type { City } from "@/lib/world-cities";
import * as placesApi from "@/lib/api/places";
import { COUNTRIES_STATIC } from "@/lib/seo/countries-static";
import { canonicalCountrySlug, storeCountrySlug } from "@/lib/seo/country-canonical";
import { cachedJson } from "@/lib/server/kv-cache";

// Long-lived SHARED (Redis) TTLs for the effectively-STATIC place lists. The in-memory memo below is
// the per-process L1; this is the cross-replica L2 that also survives a restart. The country roster
// never changes → 6 months; the per-country/region place lists change rarely → 30 days. Both are
// non-empty-guarded (a transient Java outage is never cached for months). Env-tunable.
const DAY_S = 86_400;
const COUNTRY_LIST_TTL_S = Number(process.env.COUNTRY_LIST_TTL_S) > 0 ? Number(process.env.COUNTRY_LIST_TTL_S) : 180 * DAY_S;
const PLACE_LIST_TTL_S = Number(process.env.PLACE_LIST_TTL_S) > 0 ? Number(process.env.PLACE_LIST_TTL_S) : 30 * DAY_S;

// In-memory TTL memo for the HOTTEST, deterministic place reads. The Java places tier is fast, but
// the SEO pages call these repeatedly per render (looseCitySlug ~16×/render on best-time + the
// suggestion strips, nearbyCities, top-N pools) and the results are effectively static — the
// gazetteer changes rarely. Memoizing collapses the per-render fan-out to Map hits, which was the
// dominant remaining cost of the (dynamic, uncacheable-fetch) best-time render. Bounded + TTL'd;
// empty/null results are NOT cached, so a transient backend outage self-heals on the next call.
const _memo = new Map<string, { v: unknown; exp: number }>();
const MEMO_TTL_MS = Number(process.env.SEO_READ_MEMO_TTL_MS) > 0 ? Number(process.env.SEO_READ_MEMO_TTL_MS) : 30 * 60_000;
// 20,000 → 4,000 (21.09.2026). Crawlers walk tens of thousands of city pages, and each leaves
// per-city keys here (`nb|` = 36 nearby City objects, `ls|` …): the Map sat full at 20,000 for good,
// an estimated 50–200 MB of the frontend's 1,600 MB heap for entries a crawler never asks for again.
// Expired entries were also only dropped when the Map overflowed, so "30 min TTL" never freed memory.
// The hot keys (top-N pools, the country roster) are few and survive a 4,000 bound easily.
const MEMO_MAX = 4_000;
function memoEvict(now: number): void {
  // First drop what has expired — oldest first, since insertion order is expiry order here.
  for (const [k, e] of _memo) {
    if (e.exp > now) break;
    _memo.delete(k);
  }
  while (_memo.size >= MEMO_MAX) _memo.delete(_memo.keys().next().value as string);
}
async function memo<T>(key: string, fn: () => Promise<T>, cacheable: (v: T) => boolean): Promise<T> {
  const hit = _memo.get(key);
  if (hit && hit.exp > Date.now()) return hit.v as T;
  const v = await fn();
  if (cacheable(v)) {
    const now = Date.now();
    _memo.delete(key); // re-insert at the end, so insertion order stays expiry order
    if (_memo.size >= MEMO_MAX) memoEvict(now);
    _memo.set(key, { v, exp: now + MEMO_TTL_MS });
  }
  return v;
}
const nonEmpty = (a: unknown): boolean => Array.isArray(a) && a.length > 0;
const notNull = (v: unknown): boolean => v != null;
/** TEST ONLY: clear the read memo between cases. */
export function __clearSeoReadMemo(): void { _memo.clear(); }

/** country slug ('germany', 'usa') → ISO code ('DE', 'US'), or undefined. Java handles aliases.
 *  Falls back to the Intl-derived reverse map so slugs the Java tier indexes under a DIFFERENT
 *  English name still resolve — the app builds /country/<slug> links (and city-page breadcrumbs)
 *  from Intl.DisplayNames ("congo-kinshasa", "turkiye", "cote-divoire", "netherlands"), which the
 *  Java /country-code MISSES ("democratic-republic-of-the-congo", "the-netherlands") → the hub 404'd. */
export async function countryCodeForSlug(slug: string): Promise<string | undefined> {
  return (await placesApi.countryCodeForSlug(slug)) ?? countryCcFromSlug(slug) ?? undefined;
}

/** Resolve a BARE city slug → the most-populous city of that name worldwide, with an
 *  exonym (place_aliases) fallback. Mirrors the Java /resolve (1 segment). */
export function resolveBareSlug(slug: string): Promise<City | null> {
  return placesApi.resolveCity([slug]);
}

/** Resolve country/city (+ optional region) → a city. Mirrors the Java /resolve (2–3 segments). */
export function resolveCountryCity(
  countrySlug: string,
  citySlug: string,
  regionSlug?: string,
): Promise<City | null> {
  return placesApi.resolveCity(regionSlug ? [countrySlug, regionSlug, citySlug] : [countrySlug, citySlug]);
}

/** Spacing before each place-store retry (ms), in order — so the wait grows instead of repeating.
 *
 *  Measured on 2026-08-19: 32 failures in 12 h, arriving in CLUSTERS — nine inside a single minute
 *  right after a deploy, while the Java store itself sat at 0.13 % CPU answering /resolve in 0 ms
 *  and had never restarted. The timeout is not the store being slow; it is this process's event
 *  loop being saturated (cold replica + warmer sweep + crawler burst), a condition that lasts
 *  SECONDS. A single 300 ms retry re-entered the same jam and failed with it. The second gap is
 *  long enough to outlive a burst; a genuinely dead store still fails, just a little later. */
const RESOLVE_RETRY_DELAYS_MS = [300, 1500];

/* ── Zeitbudget und Schutzschalter ───────────────────────────────────────────────────────────────
 *
 * Die Wiederholungen oben sind für einen SEKUNDENLANGEN Stau geschrieben. Am 02.09.2026 hielt der
 * Zustand Stunden, und dann kehrt sich ihre Wirkung um. Gemessen an dem Tag:
 *
 *   Java-API, 07:00–07:12:  13.779 Anfragen, ø 5.017 ms, davon 13.306 mit Status 500
 *   HikariCP:               places-pool — total=40, active=40, idle=0, WAITING=63
 *   nginx, dieselbe Zeit:   Status 200 ø 9,13 s · Status 500 ø 21,77 s · Status 499 ø 28,45 s
 *
 * Drei Versuche à 6 s Timeout plus [300, 1500] ms Pausen ergeben 19,8 s, in denen EINE Seitenanfrage
 * einen Render-Slot besetzt — und die gemessenen 14,9–19,6 s Mittel treffen genau das. Bei den
 * zugelassenen ~9 Anfragen/s standen daraus 111 bis 196 Renderings gleichzeitig offen, was den
 * 1.344-MB-Heap beider Replikas füllte: fünf Abstürze an einem Vormittag.
 *
 * Und jeder Versuch schickte eine weitere Anfrage an einen Pool, in dem schon 63 warteten —
 * gemessen ~2,1 API-Aufrufe je zugelassener Seitenanfrage. Die Wiederholung verdreifachte die Last,
 * die sie überleben sollte.
 *
 * ZWEI GRENZEN, weil eine allein nicht reicht:
 *
 *  • Das BUDGET deckelt, was eine einzelne Anfrage kosten darf. 8 s lassen bei einem Timeout von
 *    6 s genau eine Wiederholung zu, wenn der erste Versuch schnell scheitert — und keine, wenn er
 *    das Timeout ausschöpft. Der Fall, für den die Wiederholung geschrieben wurde (kurzer Stau,
 *    erster Versuch scheitert in Millisekunden), bleibt damit vollständig erhalten.
 *
 *  • Der SCHALTER deckelt, was die Summe aller Anfragen dem Store antut. Fällt er flächendeckend
 *    aus, ist ein zweiter Versuch keine Rettung, sondern zusätzliche Last: ab 20 Ausfällen in
 *    10 Sekunden läuft 30 Sekunden lang nur noch EIN Versuch je Anfrage. Er schließt sich von
 *    selbst, sobald wieder etwas gelingt.
 *
 * Der Schalter ist bewusst PRO PROZESS und nicht geteilt. Ein gemeinsamer Zustand in Redis wäre
 * genauer, aber er wäre ein weiterer Netzaufruf auf genau dem Pfad, der gerade überlastet ist. */
const RESOLVE_TOTAL_BUDGET_MS = 8000;
const BREAKER_THRESHOLD = 20;
const BREAKER_WINDOW_MS = 10_000;
const BREAKER_COOLDOWN_MS = 30_000;
/** Wie oft die Erschöpfungsmeldung höchstens ins Log darf. */
const WARN_THROTTLE_MS = 10_000;

let breakerWindowStart = 0;
let breakerFailures = 0;
let breakerOpenUntil = 0;
let lastWarnAt = 0;
let suppressedWarns = 0;

function breakerIsOpen(now: number): boolean {
  return now < breakerOpenUntil;
}

function breakerNoteFailure(now: number): void {
  if (now - breakerWindowStart > BREAKER_WINDOW_MS) {
    breakerWindowStart = now;
    breakerFailures = 0;
  }
  if (++breakerFailures >= BREAKER_THRESHOLD) {
    breakerOpenUntil = now + BREAKER_COOLDOWN_MS;
    breakerFailures = 0;
    breakerWindowStart = now;
  }
}

/** Ein Erfolg schließt den Schalter sofort: der Store antwortet wieder, es gibt nichts zu schonen. */
function breakerNoteSuccess(): void {
  breakerFailures = 0;
  breakerOpenUntil = 0;
}

/** Nur für Tests: den Schalterzustand zurücksetzen, damit ein Fall den nächsten nicht beeinflusst. */
export function __resetResolveBreakerForTests(): void {
  breakerWindowStart = 0;
  breakerFailures = 0;
  breakerOpenUntil = 0;
  lastWarnAt = 0;
  suppressedWarns = 0;
}

/**
 * Resolve a /weather or /compare path's segments → a city. 1 segment = bare slug (most-populous of
 * that name worldwide, exonym fallback); 2 = country/city; 3 = country/region/city.
 *
 * RETRIES LIVE HERE, not in one caller. The policy above was written for the 2026-08-18 incident
 * and applied in lib/seo/resolve-city-server — which /air-quality and the other verticals go
 * through, but /weather does NOT: it calls resolveCityLoose, one layer below, and therefore had no
 * retry at all. The site's largest route was the one without it, and it showed: of the nine HTTP
 * 500s Ahrefs hit during the 31.08.2026 crawl, five were /weather URLs and all nine answered 200
 * on retest. Putting the retry at the layer every caller shares is what stops the next route from
 * inheriting the gap by accident.
 *
 * PlaceStoreUnavailableError is RETHROWN once the attempts are exhausted — an unreachable store
 * must surface as a 5xx (one re-crawl) and never as a 404 (an index eviction). Only availability
 * failures are retried; anything else propagates immediately.
 */
export async function resolveCityDb(segments: string[]): Promise<City | null> {
  const started = Date.now();
  let lastErr: unknown;
  // Bei offenem Schalter genau EIN Versuch — die Wiederholungen sind das, was der Store gerade
  // nicht verträgt.
  const maxAttempts = breakerIsOpen(started) ? 1 : RESOLVE_RETRY_DELAYS_MS.length + 1;
  let attempts = 0;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    if (attempt > 0) {
      const delay = RESOLVE_RETRY_DELAYS_MS[attempt - 1];
      // Zeitbudget: nur wiederholen, wenn Pause UND ein voller weiterer Versuch noch hineinpassen.
      // Ohne diese Zeile ist die Obergrenze nicht die Summe der Pausen, sondern die Summe der
      // TIMEOUTS — und die ist es, die die Anfrage 20 Sekunden festhält.
      if (Date.now() - started + delay + placesApi.TIMEOUT_MS > RESOLVE_TOTAL_BUDGET_MS) break;
      await new Promise((r) => setTimeout(r, delay));
    }
    attempts++;
    try {
      const city = await placesApi.resolveCity(segments);
      breakerNoteSuccess();
      return city;
    } catch (e) {
      if (!(e instanceof placesApi.PlaceStoreUnavailableError)) throw e;
      breakerNoteFailure(Date.now());
      lastErr = e;
    }
  }
  // If this line ever reports exhaustion in bulk, the cause is the store, not a burst, and the
  // answer is capacity rather than another retry. GEDROSSELT: am 02.09. standen 230.000 Logzeilen
  // in 22 Minuten, weil jeder dieser Fehler seine DOMException-Ursache mit ausgab (~23 Zeilen je
  // Stück). Ein Log, das im Vorfall unlesbar wird, ist im Vorfall wertlos.
  if (Date.now() - lastWarnAt > WARN_THROTTLE_MS) {
    lastWarnAt = Date.now();
    console.warn(
      `[resolve-city] place store unavailable after ${attempts} attempt(s), ${Date.now() - started} ms:`,
      segments.join("/"),
      (lastErr as Error).message,
      suppressedWarns > 0 ? `(+${suppressedWarns} weitere unterdrückt)` : "",
    );
    suppressedWarns = 0;
  } else {
    suppressedWarns++;
  }
  throw lastErr;
}

/** ResolvedCity wrapper so callers keep using r.city / r.countrySlug / r.citySlug / r.region. */
export interface ResolvedCity {
  city: City;
  countrySlug: string;
  citySlug: string;
  region?: string;
}

/** Resolve loose path segments → a ResolvedCity. 1 seg = bare slug; 2 = country/city;
 *  3 = country/region/city. citySlug is the input tail; region only for the 3-level form. */
export async function resolveCityLoose(segments: string[]): Promise<ResolvedCity | null> {
  const city = await resolveCityDb(segments);
  if (!city) return null;
  return {
    city,
    countrySlug: countrySlugFromCode(city.countryCode),
    citySlug: segments[segments.length - 1] ?? city.slug ?? "",
    region: segments.length === 3 ? segments[1] : undefined,
  };
}

/** Top-N most-populous places worldwide (pop-desc). */
export async function topWorldCities(n: number): Promise<City[]> {
  return memo(`tw|${n}`, async () => (await placesApi.topWorldCities(n)) ?? [], nonEmpty);
}

/** Top-N most-populous places of a country (pop-desc). */
export async function topCitiesOf(countryCode: string, n: number): Promise<City[]> {
  // L1 in-process memo → L2 shared Redis (30 d) → Java. Both non-empty-guarded.
  return memo(
    `tc|${countryCode}|${n}`,
    () => cachedJson(`cities:${countryCode}:${n}`, PLACE_LIST_TTL_S, async () => (await placesApi.topCitiesOf(countryCode, n)) ?? [], nonEmpty),
    nonEmpty,
  );
}

/** Sitemap population floor — the minimum population a primary place needs to enter the
 * XML sitemap. It can be raised for stricter rollouts, but never lowered below the page-level
 * index gate: a sitemap must not advertise URLs whose metadata says noindex. */
export function sitemapMinPop(): number {
  const v = Number(process.env.SITEMAP_MIN_POP);
  return Number.isFinite(v) ? Math.max(PRIMARY_CITY_MIN_POP, Math.floor(v)) : PRIMARY_CITY_MIN_POP;
}

/** The api's sitemap floor is below this tier's page index floor. */
export class SitemapFloorMismatchError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SitemapFloorMismatchError";
  }
}

let warnedUnknownFloor = false;

/** The api decides WHICH cities the sitemap lists; this tier decides whether a city PAGE is
 *  indexable. With the api's floor below ours, every city between the two floors is advertised
 *  while its own page says noindex. Not hypothetical: from 07.09. to 15.09.2026 the api image was
 *  never rebuilt, kept the old 2.000 floor against our 20.000, and the sitemap offered ~61.000 such
 *  URLs. Refuse instead of advertise — the caller omits the city chunks and logs an error.
 *  An api older than 1.3.2 does not report its floor (null): warned once, not refused, because
 *  dropping every city chunk would also drop the indexable ones. */
export function assertSitemapFloor(apiMinPop: number | null): void {
  const ours = sitemapMinPop();
  if (apiMinPop == null) {
    if (!warnedUnknownFloor) {
      warnedUnknownFloor = true;
      console.warn(`[sitemap] the api does not report its sitemap floor (older than api 1.3.2) — cannot check it against ${ours}`);
    }
    return;
  }
  if (apiMinPop < ours) {
    throw new SitemapFloorMismatchError(`api sitemap floor ${apiMinPop} is below the page index floor ${ours}`);
  }
}

/** How many distinct INDEXABLE city pages exist — primary (non-shadowed) places at/above the
 *  sitemap floor. Throws when the backend is unavailable, or when its floor is below the page
 *  floor, so cityChunkCountSafe can omit city chunks (rather than pinning a wrong count). */
export async function indexableCityPathCount(): Promise<number> {
  const r = await placesApi.sitemapCount();
  if (r == null) throw new Error("places backend unavailable");
  assertSitemapFloor(r.minPop);
  return r.count;
}

/** A KEYSET cursor into the indexable-places ordering (population DESC, id ASC). */
export interface CityCursor {
  pop: number;
  id: number;
}

/** The next page of indexable city paths `/weather/<countrySlug>/<slug>` after `cursor`
 *  (null = first page), ordered population DESC, id ASC. Keyset pagination in Java (O(limit)
 *  at any depth). Empty page on a backend outage. */
export async function indexableCityPathsAfter(
  cursor: CityCursor | null,
  limit: number,
): Promise<{ paths: string[]; next: CityCursor | null }> {
  const page = await placesApi.indexableCityPathsAfter(cursor, limit);
  return page ? { paths: page.paths, next: page.next } : { paths: [], next: null };
}

/**
 * Number of city sitemap chunks of `chunkSize` — gedeckelt auf CITY_SITEMAP_CAP.
 *
 * Der Deckel (19.09.2026, Betreiberentscheidung) ist eine CRAWL-BUDGET-Entscheidung und keine
 * Indexierungs-Entscheidung: die Stadtseiten unterhalb bleiben indexierbar, erreichbar und
 * intern verlinkt, sie werden nur nicht mehr beworben. Googlebot holte seit dem 01.09. rund
 * 1.300 Seiten am Tag; 67.268 beworbene Stadtseiten sind bei dieser Rate ein Durchlauf in 52
 * Tagen, und das ist nur diese eine Gruppe von 28.
 *
 * Dass der Schnitt die GROESSTEN behaelt, ist keine Annahme, sondern die Sortierung: die
 * Schnittstelle liefert nach Einwohnerzahl absteigend (population DESC, id ASC), also sind die
 * ersten 25.000 die 25.000 groessten. Die 25.000. Stadt der Welt liegt bei rund 50.000
 * Einwohnern — der Deckel trifft damit ungefaehr dieselbe Menge wie die Regel „ab 50.000".
 *
 * NICHT umgesetzt und bewusst vermerkt: die beiden anderen Zweige der Vorgabe („ODER
 * Verwaltungssitz, ODER in DE/AT/CH") brauchen die Java-Abfrage selbst — hier ist nur die Zahl
 * bekannt, nicht die Eigenschaft.
 */
export async function cityChunkCount(chunkSize: number): Promise<number> {
  const n = Math.min(await indexableCityPathCount(), CITY_SITEMAP_CAP);
  return Math.ceil(n / chunkSize);
}

/** cityChunkCount, degrading to 0 when the place backend is unreachable — the SEO surface
 *  shrinks to the static + non-city chunks instead of failing the whole sitemap family.
 *  Used by the sitemap chunk enumerator AND the /sitemap-index.xml route so the two can't
 *  disagree when the backend is down. */
export async function cityChunkCountSafe(chunkSize: number): Promise<number> {
  try {
    return await cityChunkCount(chunkSize);
  } catch (e) {
    if (e instanceof SitemapFloorMismatchError) {
      // Not an outage: a deploy left the tiers on different rules. An error, so it is seen.
      console.error("[sitemap] city chunks omitted — the tiers disagree on the population floor:", e.message);
      return 0;
    }
    console.warn(
      "[sitemap] place backend unavailable — city chunks omitted:",
      e instanceof Error ? e.message : e,
    );
    return 0;
  }
}

/** Keyset START cursors for sitemap city chunks of size `chunkSize` (the cursor BEFORE each
 *  chunk k≥1; chunk 0 starts at null). Cached per chunkSize; a failed load is NOT cached. */
const _boundaries = new Map<number, Promise<CityCursor[]>>();
export function cityChunkBoundaries(chunkSize: number): Promise<CityCursor[]> {
  let p = _boundaries.get(chunkSize);
  if (!p) {
    p = (async () => {
      const b = await placesApi.cityChunkBoundaries(chunkSize);
      if (!b) throw new Error("places backend unavailable");
      return b;
    })().catch((e) => {
      _boundaries.delete(chunkSize);
      throw e;
    });
    _boundaries.set(chunkSize, p);
  }
  return p;
}

/** Distinct country slugs that have at least one place (for /country, /best-weather …). */
export async function allCountrySlugs(): Promise<string[]> {
  // The country roster is fixed → shared-Redis cached 6 months; non-empty-guarded.
  const slugs = await cachedJson("country-slugs", COUNTRY_LIST_TTL_S, async () => (await placesApi.allCountrySlugs()) ?? [], nonEmpty);
  // These feed the SITEMAP and generateStaticParams, so a backend slug that the target page
  // canonicalises away is handed straight to Google. Re-key onto the canonical form.
  return slugs.map(canonicalCountrySlug);
}

// The country-slug alias tables moved to lib/seo/country-canonical.ts — pure data over the bundled
// roster, with no dependency on this place-data layer. They are re-exported here so every existing
// importer keeps working; the move exists so the sitemap chunk route (and its unit tests) can
// canonicalise a slug without mocking the whole store. See that module for the why.
export { canonicalCountrySlug, storeCountrySlug } from "@/lib/seo/country-canonical";

// ── Geo proximity (internal linking) ─────────────────────────────────────────
/** Nearest OTHER cities to a place (great-circle), for internal linking. Same-name places
 *  excluded. Computed in Java (bbox window + haversine re-rank). Empty on outage. */
export async function nearbyCities(c: City, n: number, minPop = 0): Promise<City[]> {
  return memo(`nb|${c.lat}|${c.lon}|${c.name}|${n}|${minPop}`, async () => (await placesApi.nearbyCities(c.lat, c.lon, c.name, n, minPop)) ?? [], nonEmpty);
}

/** The single nearest city to arbitrary coordinates (e.g. an airport). */
export function nearestCityToCoord(lat: number, lon: number): Promise<City | null> {
  return memo(`nc|${lat}|${lon}`, () => placesApi.nearestCityToCoord(lat, lon), notNull);
}

/** Nearest REAL town/city (population ≥ 1000 AND admin1-tagged) to a coordinate — for
 *  ENRICHING a detected / clicked place with its full official name + region. */
export function nearestNamedPlace(lat: number, lon: number): Promise<City | null> {
  return placesApi.nearestNamedPlace(lat, lon);
}

// ── Region hierarchy (admin1 hubs) ───────────────────────────────────────────
export interface ResolvedRegion {
  countryCode: string;
  countrySlug: string;
  regionSlug: string;
  regionName: string;
}

/**
 * Resolve a /weather/<country>/<region> hub URL (2 segments, 2nd is an admin1 region that has
 * cities) — or null. Only called after a real city of that slug misses.
 *
 * BOTH COUNTRY FORMS, IN AND OUT. The place store indexes ~30 countries under a different English
 * name than Intl gives us, and this endpoint compares the SLUG, not the country code. So the store
 * answers `turkey/tokat-province` and refuses `turkiye/tokat-province` — while every URL the site
 * emits carries the Intl form, because the sitemap route runs each path through
 * canonicalCountryPath(). The two halves of that alias problem were fixed at different times and
 * never met here.
 *
 * Measured on 2026-08-31, and the correlation is exact: of the 2.039 region-hub URLs in the
 * sitemap, 124 carry a rewritten country across 18 countries (congo-kinshasa 15, turkiye 14,
 * cote-divoire 13, hong-kong-sar-china 11, myanmar-burma 11, …). Of the 121 that canonicalised
 * somewhere else, the 57 still broken after the resolver-precedence fix were 57/57 rewritten
 * countries, and the 64 that fix repaired were 0/64. Nothing else was involved.
 *
 * What that cost: for each of those regions the hub had NO reachable URL at all. The advertised
 * `/weather/turkiye/tokat-province` fell through to a loose city match and canonicalised onto
 * `/weather/turkiye/tokat` — which is the CITY Tokat, not the province.
 *
 * The retry costs one extra call only on the miss path, and only for the ~30 aliased countries;
 * storeCountrySlug returns undefined for the other ~218, so nothing else even tries.
 *
 * The ANSWER is re-canonicalised on the way out. The store replies `countrySlug: "turkey"`, and
 * the page builds its canonical from that field — resolving through the alias while returning the
 * store's form would move the hub's canonical off the URL the sitemap advertises, which is the
 * same defect one layer down.
 */
export async function resolveRegion(segments: string[]): Promise<ResolvedRegion | null> {
  if (segments.length !== 2) return null;
  const [country, region] = segments as [string, string];
  const hit =
    (await placesApi.resolveRegion(segments)) ??
    (await (async () => {
      const store = storeCountrySlug(country);
      return store ? placesApi.resolveRegion([store, region]) : null;
    })());
  if (!hit) return null;
  return { ...hit, countrySlug: canonicalCountrySlug(hit.countrySlug) };
}

/** English admin1 display name for a region slug, or the slug as fallback. */
export async function regionDisplayName(countryCode: string, regionSlug: string): Promise<string> {
  return (await placesApi.regionDisplayName(countryCode, regionSlug)) ?? regionSlug;
}

/** Top-N most populous cities of an admin1 region (region hub page). Shared-Redis cached 30 d — the
 *  places-by-region list changes rarely; non-empty-guarded so an outage isn't cached. */
export async function citiesInRegion(countryCode: string, regionSlug: string, n: number): Promise<City[]> {
  return cachedJson(`region-cities:${countryCode}:${regionSlug}:${n}`, PLACE_LIST_TTL_S, async () => (await placesApi.citiesInRegion(countryCode, regionSlug, n)) ?? [], nonEmpty);
}

/** Admin1 regions of a country that have ≥1 place, name-sorted, top-N (country hub). Shared-Redis
 *  cached 30 d (region set is effectively static); non-empty-guarded. */
export async function regionsOf(countryCode: string, n = 24): Promise<Array<{ slug: string; name: string }>> {
  return cachedJson(`regions:${countryCode}:${n}`, PLACE_LIST_TTL_S, async () => (await placesApi.regionsOf(countryCode, n)) ?? [], nonEmpty);
}

/** Every region-hub path (`/weather/<country>/<region>`) with ≥1 place — sitemap + SSG. */
export async function allRegionPaths(): Promise<string[]> {
  return (await placesApi.allRegionPaths()) ?? [];
}

/** INDEXABLE region-hub paths (`/weather/<country>/<region>`) with ≥ minCities places — the sitemap
 *  counterpart to the page's citiesInRegion ≥ REGION_HUB_MIN_CITIES index gate (city-slug collisions
 *  excluded backend-side). Empty on a backend outage (the region-hubs sitemap category degrades). */
export async function regionHubPaths(minCities: number): Promise<string[]> {
  return (await placesApi.regionHubPaths(minCities)) ?? [];
}

/** Every country as { slug, name, cc, lat, lon } — coords from the country's most populous
 *  place, name-sorted (for the /countries hub).
 *
 *  The country set is FIXED, so a null/empty API result (the Java backend is UNREACHABLE at
 *  `docker build` time, which used to bake an EMPTY /countries grid served stale for the ISR
 *  window) falls back to the bundled snapshot — the grid is then never empty at build or on a
 *  runtime blip. See [countries-static.ts] + scripts/gen-countries-static.mjs. */
export async function allCountriesDetailed(): Promise<Array<{ slug: string; name: string; cc: string; lat: number; lon: number }>> {
  // The country roster NEVER changes → shared-Redis cached 6 MONTHS. Only the LIVE Java result is
  // cached (non-empty guard), so the bundled static fallback below is never cached in its place —
  // once Java recovers the next call repopulates the shared cache with live data.
  const live = await cachedJson("countries-detailed", COUNTRY_LIST_TTL_S, async () => (await placesApi.allCountriesDetailed()) ?? [], nonEmpty);
  return canonicalSlugs(live.length > 0 ? live : COUNTRIES_STATIC.map((c) => ({ slug: c.slug, name: c.name, cc: c.cc, lat: c.lat, lon: c.lon })));
}

/**
 * Re-key a country list onto the slug the SITE canonicalises to.
 *
 * The Java places API (and therefore the generated COUNTRIES_STATIC snapshot of it) carries its
 * own slug, while /country/<slug> canonicalises to `countrySlug(cc)` — the Intl-derived form. For
 * 30 countries the two disagree: the backend says "turkey", "the-netherlands", "ivory-coast", the
 * canonical is "turkiye", "netherlands", "cote-divoire". The resolver accepts both, so nothing
 * 404s — but every country grid built from this list linked a URL the target page then disavows,
 * spending crawl budget on 30 duplicates. Deriving from the ISO code here fixes both the live and
 * the fallback path at once; the backend slug stays the fallback if Intl yields nothing.
 */
function canonicalSlugs<T extends { slug: string; cc: string }>(list: T[]): T[] {
  return list.map((c) => {
    const canonical = countrySlugFromCode(c.cc);
    return canonical && canonical !== c.slug ? { ...c, slug: canonical } : c;
  });
}

/** Geographic Europe (incl. transcontinental) — mirrors the Java EUROPE_CC. */
const EUROPE_CC = new Set([
  "DE", "FR", "IT", "ES", "GB", "PL", "RO", "NL", "BE", "CZ", "GR", "PT", "SE", "HU", "AT",
  "CH", "BG", "DK", "FI", "SK", "NO", "IE", "HR", "RS", "LT", "SI", "LV", "EE", "IS", "LU",
  "MT", "CY", "UA", "BA", "AL", "MK", "ME", "MD", "BY", "RU", "TR", "XK",
]);

/** Top-N most populous European cities (city-page "best weather in Europe" ranking). */
export async function topEuropeCities(n: number): Promise<City[]> {
  return (await topWorldCities(200)).filter((c) => EUROPE_CC.has(c.countryCode)).slice(0, n);
}

// ── Sitemap path generators ──────────────────────────────────────────────────
/** Top-N canonical city paths `/weather/<country>/<slug>` by population — the primary
 *  (non-shadowed) place per (country, slug). Drives the sitemap's secondary per-city page
 *  types (air-quality/pollen/outdoor/faq) for the top slice. */
export async function topCityPaths(n: number): Promise<string[]> {
  return (await placesApi.topCityPaths(n)) ?? [];
}

/** Up to `cap` canonical city paths, pop-desc, ALL with population >= minPop. The secondary
 *  page types noindex below their pop threshold, so the sitemap must never list a sub-threshold one.
 *
 *  The default floor keeps the admin-seat exemption (a provincial capital is indexable whatever its
 *  census figure) — matching cityIndexRobots. `strict` drops it, for the micro-niche families whose
 *  page gate (microNicheRobots, 300k) has no such exemption. */
export async function cityPathsAbovePop(minPop: number, cap: number, strict = false): Promise<string[]> {
  return (await placesApi.cityPathsAbovePop(minPop, cap, strict)) ?? [];
}

/** Region-qualified 3-level paths for SHADOWED same-name places (the non-most-populous twin of a
 *  name in a country) that carry a region — the twin's only page, since its bare URL belongs to
 *  the bigger place. Gated at SHADOWED_TWIN_MIN_POP to match primaryCityRobots: below that floor
 *  the page is noindex, and a sitemap must never advertise what the page refuses to index. */
export async function shadowedCityPaths(minPop = SHADOWED_TWIN_MIN_POP): Promise<string[]> {
  return (await placesApi.shadowedCityPaths(minPop)) ?? [];
}

// ── Distinct-place counts (cities directory) ─────────────────────────────────
/** Distinct-place count per country (ISO-2 → count), whole set. */
export async function cityCounts(): Promise<Record<string, number>> {
  return (await placesApi.cityCounts()) ?? {};
}

/** Distinct-place count for one country. */
export async function cityCountOf(countryCode: string): Promise<number> {
  return (await placesApi.cityCountOf(countryCode)) ?? 0;
}

// ── generateStaticParams ─────────────────────────────────────────────────────
/** Top-N canonical city path params {slug:[country,city]} for generateStaticParams. */
export async function topCityParams(n: number): Promise<Array<{ slug: string[] }>> {
  const j = await placesApi.topCityParams(n);
  return j ? j.map((p) => ({ slug: [p.country, p.city] })) : [];
}

// ── Loose place resolution (best-time-to-visit: country-first, else city) ─────
export interface ResolvedPlace {
  lat: number;
  lon: number;
  name: string;
  countryCode: string;
  isCountry: boolean;
  slug: string;
  pop: number;
}
/** Country-first loose place resolution: a country slug → the nation (largest city's coords),
 *  else a bare city (exonym). Mirrors the Java /resolve-place. */
export function resolvePlaceLoose(slug: string): Promise<ResolvedPlace | null> {
  return placesApi.resolvePlaceLoose(slug);
}

/** The single most-populous place of EVERY country (≈ its primary city), as City objects.
 *  Used by the compare-pairs sitemap builder. Empty on outage. */
export async function primaryCityPerCountry(): Promise<City[]> {
  return (await placesApi.primaryCityPerCountry()) ?? [];
}

/** Every country as {slug,name}, name-sorted. Derived from allCountriesDetailed. */
export async function allCountries(): Promise<Array<{ slug: string; name: string }>> {
  const detailed = await allCountriesDetailed();
  return detailed.map((c) => ({ slug: c.slug, name: c.name }));
}

/** Disambiguated single-string slug for the loose verticals (/best-time-to-visit): the WORLDWIDE
 *  most-populous city of a name keeps the bare slug; every other same-named city is qualified
 *  (cs/slug or cs/region/slug). Mirrors the Java resolve semantics. */
export async function looseCitySlug(c: City): Promise<string> {
  const slug = c.slug;
  if (!slug) return cityPath(c).replace(/^\/weather\//, "");
  // Deterministic per (slug, coord) and called ~16×/render on the suggestion strips + the world
  // destinations pool — memoize so the repeated resolveCity round-trips collapse to Map hits.
  return memo(`ls|${slug}|${c.lat}|${c.lon}`, async () => {
    const top = await placesApi.resolveCity([slug]);
    if (top && top.lat === c.lat && top.lon === c.lon) return slug; // worldwide winner → bare slug
    return cityPath(c).replace(/^\/weather\//, ""); // qualified: cs/slug or cs/region/slug
  }, () => true);
}
