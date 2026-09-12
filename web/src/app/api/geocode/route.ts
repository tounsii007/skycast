// Same-origin place search. PRIMARY source is the local place DB via the Java backend
// (/api/v1/geocode) — millions of places, no rate limit. The free Open-Meteo geocoder is only a
// FALLBACK for when the backend is unavailable: on its own it 429s hard without a paid key, which
// is exactly what made the search box return "no place found" for even Cologne / Mahdia / Köln.
// The backend response (GeoPlace[]) is mapped to the Open-Meteo `{results:[…]}` shape so the client
// mapper (lib/open-meteo geocode()) stays unchanged. Cached ~1h (place coordinates are static).
// Every path — backend, fallback, and the alias merge — ranks its rows through the SAME function
// (rankGeoResults in lib/geo-rank), so which source answered can never change which city leads.
//
// Die Reihenfolge selbst steht in lib/geo-rank.ts, mitsamt dem Anlassfall vom 31.08.2026:
// Standort Marburg, Eingabe „Marb“, und Marburg war unter den zehn Treffern nicht dabei.
// Zwei Dinge hängen hier in der Route daran:
//   1. `near=<lat>,<lon>` (+ `cc`) — der Standort des Suchenden. Rein optional; ohne ihn ist die
//      Reihenfolge exakt die alte (Einwohnerzahl), nur mit der Treffergüte-Stufe davor.
//   2. Ein GRÖSSERES Kandidatenfenster. Der Geokodierer liefert nach eigener Ordnung, und bei
//      count=10 war Marburg schlicht nicht in der Antwort — es stand dort auf Rang 25. Keine
//      Sortierung der Welt holt eine Zeile zurück, die nie geliefert wurde. Wir fragen deshalb
//      RANK_POOL Zeilen an, sortieren neu und schneiden auf `count` zurück. Die Antwort ist eine
//      Stunde zwischengespeichert, der Mehraufwand fällt also je Suchbegriff einmal an.
import { withApiCounter } from "@/lib/api-stats";
import { OM, jsonError, proxyJson, safeLang } from "../_upstream";
import { INTERNAL_ACCEPT_HEADERS, INTERNAL_API_CONFIGURED } from "@/lib/api/internal-auth";
import { geoQueryAliases } from "@/lib/geo-query-alias";
import { dedupeNearby, normalizeName, parseNear, rankGeoResults, type NearPoint, type RankableGeo } from "@/lib/geo-rank";
import { fuzzyMajorRows, majorPrefixRows } from "@/lib/geo-major-index";
import { airportByIata } from "@/lib/seo/airports";
import { localizedCountry } from "@/lib/place-i18n";

const MAX_Q = 120; // cap the query length (CWE-1284) before any upstream work.
/** Wie viele Zeilen wir uns zum Sortieren holen, wenn der Aufrufer nur die üblichen zehn will.
 *  40 reicht mit Abstand für den Anlassfall (Marburg lag auf Rang 25) und bleibt eine einzige
 *  Anfrage — die Obergrenze des Geokodierers liegt bei 100. */
const RANK_POOL = 40;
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
  // Islands carry no population in GeoNames, so "Rügen" (Germany's largest island, typed as
  // "Ruegen") ranked below the 13k town of Rügenwalde in Poland (live, 12.09.2026). An island a
  // person searches for by name is a destination, not a hamlet.
  ISL: 20_000, // island
  ISLS: 20_000, // islands (archipelago)
};

/** Effective population used for ranking: the real population, or an admin-seat importance floor
 *  when the population is 0/missing (see ADMIN_POP_FLOOR). */
function rankPop(p: BackendGeo): number {
  const pop = p.population ?? 0;
  if (pop > 0) return pop;
  return (p.featureCode && ADMIN_POP_FLOOR[p.featureCode]) || 0;
}

/** Eine Backend-Zeile in der Form, die die Reihenfolge braucht (lib/geo-rank). */
function toRankable(p: BackendGeo): RankableGeo {
  return {
    name: p.name,
    latitude: p.latitude,
    longitude: p.longitude,
    countryCode: p.countryCode,
    effectivePopulation: rankPop(p),
  };
}

/** Stable re-rank of the backend geocoder rows. Pure + exported for the unit test.
 *
 *  Sortiert wird über die gemeinsame Funktion in lib/geo-rank: zuerst nach Treffergüte
 *  (Namensanfang vor Zweitnamen-Treffer), dann nach Einwohnerzahl + Nähe. Die
 *  Verwaltungssitz-Untergrenze (ADMIN_POP_FLOOR) fließt als `effectivePopulation` ein, das
 *  bisherige Verhalten bleibt darin also erhalten.
 *
 *  `terms` sind die Eingabe UND die Namensvarianten — siehe die Begründung in geo-rank. */
export function rankBackendGeo(rows: BackendGeo[], terms: readonly string[] = [], near?: NearPoint | null): BackendGeo[] {
  const paired = rows.map((p) => ({ p, r: toRankable(p) }));
  const order = new Map(paired.map(({ p, r }) => [r, p]));
  return rankGeoResults(paired.map((x) => x.r), terms, near).map((r) => order.get(r)!);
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
async function backendRows(q: string, lang: string, count: number, signal?: AbortSignal): Promise<BackendGeo[] | null> {
  if (!BACKEND || !INTERNAL_API_CONFIGURED || !BACKEND_Q.test(q)) return null;
  try {
    // `lang` reaches the backend (and its upstream) because a row's REGION name is only ever
    // what the geocoder returned — the client localizes the COUNTRY from its ISO code, but has
    // no table for "Land Berlin" / "Bayern". Dropping it here is what left the region English.
    //
    // `count` genauso: das Backend gab zehn Zeilen in der Reihenfolge des Geokodierers zurueck,
    // und da fehlte der gesuchte Ort oft schon (Marburg stand auf "Marb" auf Rang 25). Ohne
    // groesseres Fenster kann die Sortierung hier nichts ausrichten.
    const r = await fetch(`${BACKEND}/api/v1/geocode?q=${encodeURIComponent(q)}&lang=${encodeURIComponent(lang)}&count=${count}`, {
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

/** Eine Open-Meteo-Zeile in der Form, die die Reihenfolge braucht. */
function toRankableOm(r: OmResult): RankableGeo {
  return {
    name: r.name,
    latitude: r.latitude,
    longitude: r.longitude,
    countryCode: r.country_code,
    effectivePopulation: rankPopOm(r),
  };
}

/**
 * Merge the result sets of the alias lookups and the user's own words into one list.
 *
 * Ranked rather than concatenated, because concatenation would only move the problem: putting
 * the alias hits first would bury a good literal match, putting them last would leave Rome
 * below a Lesotho village.
 *
 * Sortiert wird über dieselbe Funktion wie alle anderen Pfade (lib/geo-rank) — mit den
 * Namensvarianten ALS SUCHBEGRIFFE. Das ist der Punkt, an dem die neue Treffergüte-Stufe die
 * Namensvarianten-Suche nicht kaputtmacht: gegen die getippten Zeichen allein wäre „Rome“ auf
 * die Eingabe „Roma“ nur ein Teiltreffer, und das 14.000-Seelen-Roma in Lesotho stünde als
 * exakter Treffer darüber. Gegen die Begriffsliste {Roma, Rome} sind beide exakt, und die
 * Einwohnerzahl entscheidet wie bisher (Rom 2,7 Mio.).
 */
function mergeRanked(sets: OmResult[][], count: number, terms: readonly string[], near?: NearPoint | null): OmResult[] {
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
  const paired = merged.map((r) => ({ r, k: toRankableOm(r) }));
  const back = new Map(paired.map(({ r, k }) => [k, r]));
  return rankGeoResults(paired.map((x) => x.k), terms, near)
    .map((k) => back.get(k)!)
    .slice(0, count);
}

/** One Open-Meteo lookup, parsed. Returns [] on any upstream failure so a broken alias lookup
 *  can never take down the user's own query — the merged path degrades to whichever half worked. */
async function omRows(q: string, count: number, lang: string, signal?: AbortSignal, countryCode?: string): Promise<OmResult[]> {
  const upstream =
    `${OM.geocode}?name=${encodeURIComponent(q)}&count=${count}` +
    `&language=${encodeURIComponent(lang)}&format=json` +
    (countryCode ? `&countryCode=${encodeURIComponent(countryCode)}` : "");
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
  const backend = await backendRows(q, lang, count, signal);
  if (backend) return backend.map(toOmResult);
  return omRows(q, count, lang, signal);
}

/** The country a reader of this UI language most likely lives in — the tie-breaker for a postcode
 *  when the client sent no location. "10115" is Berlin-Mitte AND a Manhattan ZIP; ranked by
 *  population, New York won for a German reader (live, 12.09.2026). */
const LANG_COUNTRY: Record<string, string> = {
  de: "DE", fr: "FR", it: "IT", es: "ES", pt: "PT", nl: "NL", pl: "PL", ru: "RU", uk: "UA", ro: "RO",
  el: "GR", cs: "CZ", sk: "SK", hu: "HU", sv: "SE", da: "DK", fi: "FI", nb: "NO", bg: "BG", hr: "HR",
  sl: "SI", lt: "LT", lv: "LV", et: "EE", ca: "ES", is: "IS", tr: "TR", ar: "SA", fa: "IR", ja: "JP",
  zh: "CN", ko: "KR", vi: "VN",
};
const POSTCODE = /^\d{4,5}$/;
const IATA = /^[A-Za-z]{3}$/;

/** Rank Open-Meteo-shaped rows with the shared rule (lib/geo-rank). */
function rankOm(rows: OmResult[], terms: readonly string[], near?: NearPoint | null): OmResult[] {
  const paired = rows.map((r) => ({ r, k: toRankableOm(r) }));
  const back = new Map(paired.map(({ r, k }) => [k, r]));
  return rankGeoResults(paired.map((x) => x.k), terms, near).map((k) => back.get(k)!);
}

/** "FRA" / "jfk" → the airport, as a result row. Only civil fields (plain or shared with an air
 *  force); a heliport or an air base is not what someone typing a code means. Live the codes found
 *  "Frankreich" and a dam in New York. */
function airportRow(q: string, lang: string): OmResult | null {
  const a = airportByIata(q);
  if (!a || (a.kind && a.kind !== "mixed")) return null;
  return {
    id: undefined,
    name: `${a.name} (${a.iata})`,
    latitude: a.lat,
    longitude: a.lon,
    country: localizedCountry(a.countryCode, lang, a.countryCode),
    country_code: a.countryCode,
    admin1: undefined,
    timezone: undefined,
    population: undefined,
    feature_code: "AIRP",
  };
}

/** "Marburg Hessen" / "Paris, Texas": the last word as a region or country filter. Live the
 *  whole string went to the geocoder as one name and found nothing; "Marburg, Deutschland"
 *  happened to work only because the geocoder itself understood the comma form. */
async function regionQualifiedRows(q: string, lang: string, count: number, near: NearPoint | null, signal?: AbortSignal): Promise<OmResult[]> {
  const parts = q.split(/[\s,]+/).filter(Boolean);
  if (parts.length < 2) return [];
  const last = parts.pop()!;
  // Only a real word can be a region: "Hessen", "Texas", "DE" — not "Paulo&count=999".
  if (!/^[\p{L}\p{M}.'-]+$/u.test(last)) return [];
  const qualifier = normalizeName(last);
  const head = parts.join(" ");
  if (head.length < 2 || qualifier.length < 2) return [];
  const rows = await rowsFor(head, RANK_POOL, lang, signal);
  const hit = rows.filter((r) => {
    const admin = normalizeName(r.admin1 || "");
    const country = normalizeName(r.country || "");
    return admin.startsWith(qualifier) || country.startsWith(qualifier) || (r.country_code || "").toLowerCase() === qualifier;
  });
  return dedupeNearby(rankOm(hit, [head], near)).slice(0, count);
}

/**
 * The one post-processing step every path goes through, so which source answered can never change
 * what the reader sees:
 *   1. big cities whose name starts with the query are added from the local index (lib/geo-major-
 *      index) — the geocoder alone never delivered Paris for "Pari";
 *   2. one ranking rule (lib/geo-rank) and one duplicate merge;
 *   3. if that is still empty: the "Ort Region" split, then the closest big-city names (typos);
 *   4. a three-letter IATA code puts its airport in front.
 */
async function finalize(
  rows: OmResult[],
  ctx: { q: string; terms: readonly string[]; near: NearPoint | null; lang: string; count: number; signal?: AbortSignal },
): Promise<OmResult[]> {
  const { q, terms, near, lang, count, signal } = ctx;
  let pool = rows;
  if (!POSTCODE.test(q)) {
    const extra = terms.flatMap((t, i) => majorPrefixRows(t, lang, i === 0 ? 4 : 2));
    // Existing rows first: a geocoder row carries the region and the geoname id, the index row
    // does not — so the index only ever ADDS a city the geocoder did not deliver.
    pool = dedupeNearby([...rows, ...extra]);
  }
  let out = dedupeNearby(rankOm(pool, terms, near)).slice(0, count);
  if (out.length === 0) out = await regionQualifiedRows(q, lang, count, near, signal);
  if (out.length === 0) out = fuzzyMajorRows(q, lang, Math.min(count, 5));
  if (POSTCODE.test(q)) {
    // A postcode the reader's own country does not have is almost never meant elsewhere: "10115"
    // for a German reader is Berlin-Mitte, not the Manhattan ZIP the global lookup returns. When
    // the country-scoped lookup found nothing, "no result" is the honest answer.
    const cc = near?.countryCode || LANG_COUNTRY[lang];
    if (cc) out = out.filter((r) => (r.country_code || "").toUpperCase() === cc.toUpperCase());
  }
  if (IATA.test(q)) {
    const airport = airportRow(q, lang);
    if (airport) {
      // Typed in capitals ("FRA") it is almost certainly the code; in lower case ("fra") it may
      // just be the start of a name, so the airport goes second.
      const at = q === q.toUpperCase() ? 0 : Math.min(1, out.length);
      out = [...out.slice(0, at), airport, ...out.slice(at)].slice(0, count);
    }
  }
  return out;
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

  // Standort des Suchenden. Rein optional und bewusst grob (der Client schickt gerundete
  // Koordinaten): er verschiebt nur die Reihenfolge, nie den Inhalt. Ohne ihn ist die
  // Reihenfolge die alte.
  const near = parseNear(url.searchParams.get("near"), url.searchParams.get("cc"));

  // Wie viele Zeilen wir uns zum Sortieren holen. Bei der Vorschlagsliste (count = 10) reicht
  // ein Fenster von 10 NICHT: der Geokodierer ordnet nach eigenem Maß, und Marburg stand auf
  // „Marb“ auf Rang 25 — es war schlicht nicht in der Antwort. Fragt der Aufrufer schon
  // selbst nach mehr (die landesweite Städtesuche), bleibt es bei seinem Wert.
  const pool = Math.max(count, RANK_POOL);

  // The user may have typed their OWN language's name for a foreign city ("Roma", "Firenze",
  // "東京", "Москва"). The upstream geocoder matches on the `name` column alone, so those either
  // find the wrong place or nothing at all — ask for the canonical spelling too and merge.
  const ctx = { q, near, lang, count, signal: req.signal };

  // A postcode is searched in the reader's own country first (their location, else the country
  // of the UI language). The backend rejects digits, so this is the Open-Meteo path.
  if (POSTCODE.test(q)) {
    const cc = near?.countryCode || LANG_COUNTRY[lang];
    if (cc) {
      const local = await omRows(q, pool, lang, req.signal, cc);
      if (local.length > 0) {
        return Response.json(
          { results: await finalize(local, { ...ctx, terms: [q] }) },
          { headers: { "cache-control": CACHE_1H } },
        );
      }
    }
  }

  const aliases = geoQueryAliases(q, lang);
  if (aliases.length > 0) {
    const terms = [q, ...aliases];
    const sets = await Promise.all(
      terms.map((term) => rowsFor(term, pool, lang, req.signal)),
    );
    const merged = mergeRanked(sets, pool, terms, near);
    return Response.json(
      { results: await finalize(merged, { ...ctx, terms }) },
      { headers: { "cache-control": CACHE_1H } },
    );
  }

  // PRIMARY: the local place DB (no rate limit). Only when it is unavailable do we hit Open-Meteo.
  const backend = await backendRows(q, lang, pool, req.signal);
  if (backend) {
    return Response.json(
      { results: await finalize(rankBackendGeo(backend, [q], near).map(toOmResult), { ...ctx, terms: [q] }) },
      { headers: { "cache-control": CACHE_1H } },
    );
  }

  // FALLBACK: Open-Meteo geocoding (free tier — rate-limited; used only if the backend is down).
  const upstream =
    `${OM.geocode}?name=${encodeURIComponent(q)}&count=${pool}` +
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
    if (Array.isArray(body.results) || body.results === undefined) {
      return Response.json(
        { ...body, results: await finalize(mergeRanked([body.results ?? []], pool, [q], near), { ...ctx, terms: [q] }) },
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
