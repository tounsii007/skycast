// SERVER-ONLY (by convention — imports a 611 KB airport dataset; never
// client-bundle). Airport data copied from the airwatch project — IATA-keyed
// { c: countryCode, n: name, la: lat, lo: lon }, ~8.6 k airports worldwide,
// plus { k: kind, o: official name, s: size class } where the place is NOT a plain
// civil airport / is bigger than a grass strip.
import RAW from "@/lib/airports.json";

/** What the place actually IS. Absent = ordinary civil airport, which is the vast majority.
 *
 *  This exists because the dataset called QIZ "Flughafen Bizerte-Sidi" — it is Bizerte Sidi
 *  Ahmed AIR BASE. Names alone could not carry the distinction: ours had the category word
 *  stripped, and the word itself has to come out in 34 languages, so it belongs in a field
 *  and not in the name. `mixed` is deliberately its own kind: Naha, Goa and Newcastle share
 *  their runway with an air force, but you can still book a flight there — they stay
 *  airports in the headline and only carry a note. */
export type AirportKind = "mil" | "mixed" | "heli" | "sea" | "closed";

export interface Airport {
  /** 3-letter IATA code (uppercase). */
  iata: string;
  name: string;
  countryCode: string;
  lat: number;
  lon: number;
  /** Absent for a plain civil airport. */
  kind?: AirportKind;
  /** Full official name, e.g. "Joint Base Andrews" for name "Andrews" — kept only where it
   *  says more than the bare proper name plus the localized kind noun. */
  officialName?: string;
  /** Region (admin1) in English, present ONLY where the bare name does not identify the airport:
   *  two "Austin" and two "Brookings" in the US, two "Charlottetown" in Canada. Carried by 80 of
   *  8,601 entries, because the decision of WHERE a label distinguishes belongs to the data, not
   *  to a rule the renderer re-derives on every page. Localized at render time. */
  regionName?: string;
  /** How big the field is, derived ONCE from the longest runway — see {@link AirportSizeClass}.
   *  Absent = under 1,200 m or no runway record at all (2,774 of 8,601). */
  sizeClass?: AirportSizeClass;
}

/** Coarse size of the field, from its LONGEST runway. Three buckets, deliberately coarse: the
 *  point is to separate "the airport this city flies from" from "a strip near this city", not to
 *  rank two international airports against each other — distance does that, inside the bucket.
 *
 *  This exists because the dataset carries no traffic figures (the same gap HUBS papers over),
 *  and sorting nearby airports by distance alone therefore produced lists that are simply wrong:
 *  Munich led with Dachau-Gröbenried, a gliding field 15 km out, and buried MUC in third; Paris
 *  led with a heliport and an air base and did not reach CDG in six; New York opened with the two
 *  Manhattan heliports. Runway length is not scheduled service — Le Bourget is 3,000 m and sells
 *  no tickets — but it is the only objective size signal in the repo (airport-runways.json,
 *  OurAirports), and it fixes the lead on every city we measured.
 *
 *  3 = ≥ 2,800 m (1,397) · 2 = ≥ 1,800 m (2,387) · 1 = ≥ 1,200 m (2,043). */
export type AirportSizeClass = 1 | 2 | 3;

/** The runway thresholds behind `s`, in metres. Exported so the size field can be RE-DERIVED from
 *  airport-runways.json in a test instead of being trusted — `s` is committed data, and committed
 *  data that nothing recomputes is data that drifts. See airport-size.test.ts. */
export const SIZE_CLASS_MIN_RUNWAY_M: Record<AirportSizeClass, number> = { 3: 2800, 2: 1800, 1: 1200 };

/** The size class for a longest-runway length in metres; 0 where there is no class (too short, or
 *  no runway record). Kept next to the thresholds so the generator, the test and the renderer all
 *  read ONE definition. */
export function runwayClass(metres: number | null | undefined): AirportSizeClass | 0 {
  if (metres == null || !Number.isFinite(metres)) return 0;
  if (metres >= SIZE_CLASS_MIN_RUNWAY_M[3]) return 3;
  if (metres >= SIZE_CLASS_MIN_RUNWAY_M[2]) return 2;
  if (metres >= SIZE_CLASS_MIN_RUNWAY_M[1]) return 1;
  return 0;
}

interface RawAirport {
  c: string;
  n: string;
  la: number;
  lo: number;
  k?: AirportKind;
  o?: string;
  r?: string;
  s?: AirportSizeClass;
}

let byIata: Map<string, Airport> | null = null;
function build(): void {
  if (byIata) return;
  byIata = new Map();
  for (const [iata, a] of Object.entries(RAW as Record<string, RawAirport>)) {
    byIata.set(iata.toLowerCase(), {
      iata,
      name: a.n,
      countryCode: a.c,
      lat: a.la,
      lon: a.lo,
      ...(a.k ? { kind: a.k } : {}),
      ...(a.o ? { officialName: a.o } : {}),
      ...(a.r ? { regionName: a.r } : {}),
      ...(a.s ? { sizeClass: a.s } : {}),
    });
  }
}

export function airportByIata(code: string): Airport | null {
  build();
  return byIata!.get(code.toLowerCase()) ?? null;
}

/**
 * Whether an airport's own page is in the SEARCH surface: index, sitemap, crawlable links.
 *
 * GSC 06.08.–14.09.2026: the whole /airport-weather detail family — 8,601 pages, 8,839 sitemap
 * URLs with 309,365 hreflang alternates — earned 1 click and 134 impressions. Nearly all of the
 * dataset is grass strips, air bases and heliports nobody looks up by name. Kept: the curated HUBS
 * (they stand in for the traffic figures the data lacks, and O'Hare has no runway row) and every
 * bookable field of size class 2 or 3 (runway >= 1,800 m) — 3,552 airports. Class 3 alone (1,267)
 * dropped Luton, LaGuardia, Nuremberg and Salzburg. Known gap: a field with NO runway record (Nice)
 * falls out; add it to HUBS if it matters. Operator decision 16.09.2026.
 * The other pages stay for visitors and answer noindex,follow; see lib/seo/retired-views.ts.
 */
export function isIndexableAirport(a: Airport): boolean {
  if (HUBS.includes(a.iata.toLowerCase())) return true;
  return (a.sizeClass ?? 0) >= 2 && (a.kind === undefined || a.kind === "mixed");
}

export function airportPath(a: Airport): string {
  return `/airport-weather/${a.iata.toLowerCase()}`;
}

// ── Der Indexboden EINE Ebene hoeher: /airport-weather/country/<slug> ────────────────────────
//
// `isIndexableAirport` steht seit dem 16.09.2026 und entscheidet ueber die 8.601 EINZELseiten.
// Die 238 LAENDERseiten darueber haben nie ein Tor bekommen — und genau dort hat der
// AdSense-Pruefer am 01.10.2026 gelesen: 28 dieser Seiten im Zugriffslog, alphabetisch
// afghanistan…botswana, also einfach der Anfang der Hub-Liste. Vierzehn davon, genau die
// Haelfte, lagen in der duennen Gruppe.
//
// Was die Seiten dort zeigen, Wortvergleich antarctica gegen aruba: 373 von 388 Woertern
// identisch (96 %), fuenf abweichende Bloecke — viermal der Landesname, einmal die
// Flughafenliste, ZWEI Namen gegen EINEN. Der ganze Unterschied zwischen zwei Seiten dieser
// Familie war also ein Landesname und ein Flughafenname.
//
// ── Die Schwelle, gemessen (airports.json, 11.10.2026) ──────────────────────────────────────
//
// Indexierbare Flughaefen je Land, 238 Laender, 3.553 indexierbare Flughaefen:
//
//     0 →  11 Laender   ·   1 →  61   ·   2 →  27   ·   3 →  20   ·   4 →  14   ·   5 →  12
//
// Drei ist die kleinste Zahl, bei der die Seite etwas sagt, was keine ihrer Unterseiten sagt:
//
//   • Bei EINEM indexierbaren Flughafen (61 Laender) ist die Laenderseite ein Duplikat ihres
//     einzigen Kindes. Dieselbe Entitaet, dieselbe Frage — und das Kind traegt zusaetzlich
//     Pisten, METAR-Zeile und Windrose. Zwei Seiten konkurrieren um eine Suchanfrage, und die
//     schlechtere ist die Laenderseite.
//   • Bei ZWEI (27 Laender) ist es der gemessene Fall oben: Landesname plus zwei Namen. Auch
//     hier beantwortet „Flughafenwetter in X" die Flughafenseite besser — Singapur, Hongkong,
//     Macao, Malta, Bahrain, Luxemburg sind Stadtstaaten und Kleinstaaten, deren Nachfrage auf
//     SIN, HKG, MFM, MLA, BAH, LUX zeigt und nicht auf ein Verzeichnis mit zwei Zeilen.
//   • Ab DREI ist die Liste ein Vergleich, den keine Einzelseite fuehrt: Zypern (Larnaka,
//     Paphos, Ercan), Ungarn, Nepal, Costa Rica, Groenland, Franzoesisch-Polynesien.
//
// Nicht hoeher, weil jede ausgeschlossene Seite verzichteter Suchtraffic ist: 4 haette 20
// weitere Laender gekostet (Island, Estland, Georgien, Ghana, Puerto Rico, Serbien …) und am
// Mass der Einzigartigkeit nichts gewonnen. Preis der Schwelle 3: 99 der 238 Seiten (41,6 %)
// fallen aus dem Index, sie enthalten aber nur 115 der 3.553 indexierbaren Flughaefen (3,2 %) —
// und jeder einzelne davon behaelt seinen HTML-Link von der Laender-Wetterseite
// (/country/<slug>, components/seo/Country.tsx: sechs je Land) und von den Stadtseiten in
// Reichweite (cityAirports).
export const AIRPORT_COUNTRY_MIN_INDEXABLE = 3;

/** Indexierbare Flughaefen je Landescode — EINMAL gezaehlt, nicht je Seitenaufruf. */
let idxByCc: Map<string, number> | null = null;
function indexableCounts(): Map<string, number> {
  if (idxByCc) return idxByCc;
  build();
  const m = new Map<string, number>();
  for (const a of byIata!.values()) {
    if (isIndexableAirport(a)) m.set(a.countryCode, (m.get(a.countryCode) ?? 0) + 1);
  }
  idxByCc = m;
  return m;
}

/** Wie viele Flughaefen dieses Landes eine indexierbare EIGENE Seite haben. */
export function indexableAirportCount(countryCode: string): number {
  return indexableCounts().get(countryCode) ?? 0;
}

/**
 * Darf /airport-weather/country/<slug> indexiert, beworben, verlinkt und monetarisiert werden?
 *
 * DIE Quelle fuer alle vier Fragen — robots-Meta (airportCountryMetadata), Anzeigen
 * (AdsAllowedProvider), die Hub-Liste und die Sitemap lesen diese eine Funktion. Zwei
 * nebeneinander gepflegte Listen waren hier der Fehler, der ueberhaupt erst moeglich gemacht
 * hat, dass die Einzelseiten ein Tor haben und die Ebene darueber nicht.
 */
export function isIndexableAirportCountry(countryCode: string): boolean {
  return indexableAirportCount(countryCode) >= AIRPORT_COUNTRY_MIN_INDEXABLE;
}

/** Die Landescodes, deren Laenderseite indexierbar ist — sortiert, damit Aufrufer stabil sind. */
export function indexableAirportCountryCodes(): string[] {
  return [...indexableCounts().keys()].filter(isIndexableAirportCountry).sort();
}

/**
 * Die Flughaefen, die auf der Laenderseite MESSWERTE bekommen (Kachelreihe) — die groessten
 * zuerst, Bahnlaenge als Mass, kuratierter Hub als Klasse 3 gelesen (dieselbe Lesart wie
 * cityAirports, und aus demselben Grund: O'Hare hat keine Pistenzeile).
 *
 * Warum gedeckelt und nicht „alle": jede Kachel ist ein Vorhersageabruf. Sechs ist, was die
 * Reihe oben auf dem Hub holt (AirportHubBoard) und was die Laender-Wetterseite verlinkt.
 *
 * ── Der Deckel, gemessen (11.10.2026) ──────────────────────────────────────────────────────
 *
 * Nutzbare (`serviceable`) Flughaefen je INDEXIERBAREM Land, 139 Laender, 7.991 Plaetze:
 *
 *     Minimum 3 · p25 11 · Median 20 · p75 46 · p90 95 · p95 211 · Maximum 1.779 (US)
 *     Histogramm: 3→1 · 4→11 · 5-6→8 · 7-10→14 · 11-20→36 · 21-50→36 · 51-100→20 · >100→13
 *
 * Was ein hoeherer Deckel kaufen wuerde — Laender, deren Liste dann VOLLSTAENDIG ist, und die
 * Abrufe, die ein Aufbau JE SEITE kostet:
 *
 *     Deckel  6 →  20/139 (14,4 %)      Deckel 20 →  70/139 (50,4 %)
 *     Deckel 10 →  34/139 (24,5 %)      Deckel 50 → 106/139 (76,3 %)
 *
 * Also: KEIN bezahlbarer Deckel macht „alle Flughaefen" wahr — die vier groessten Laender
 * (US 1.779, AU 575, CA 388, BR 352) bleiben in jeder Variante unvollstaendig, und schon
 * Deckel 20 kostet zwanzig Vorhersageabrufe je Seitenaufbau. Darum bleibt es bei sechs, und
 * der Einleitungssatz sagt seit dem 11.10.2026 „die wichtigsten Flughaefen" statt „alle"
 * (airport-hub-locales.ts, 34 Sprachen, Waechter airport-country-promise.guard.test.ts).
 * Wer den Deckel hebt, hebt den Preis je Seitenaufbau — nicht die Wahrheit des Satzes.
 *
 * Warum NICHT auf indexierbare Flughaefen gefiltert: die Zusage im Einleitungssatz („flight
 * category, cloud ceiling, visibility and wind") steht auf JEDER Laenderseite, auch auf den 99
 * duennen. Elf Laender haben ueberhaupt keinen indexierbaren Flughafen — mit dem Filter haetten
 * genau die weiter eine Zusage ohne Messwert getragen. Geschlossene Plaetze bleiben draussen
 * (`serviceable`): eine Kachel mit aktuellen Bedingungen ueber einer Piste, die heute ein
 * Wohngebiet ist, ist eine Empfehlung und falsch.
 */
export const AIRPORT_COUNTRY_TILE_CAP = 6;

export function countryTileAirports(countryCode: string, n = AIRPORT_COUNTRY_TILE_CAP): Airport[] {
  build();
  const hubSet = new Set(HUBS);
  // Kuratierter Hub ueber Klasse 3, nicht GLEICH Klasse 3 — anders als in cityAirports, und aus
  // einem Grund: dort entscheidet innerhalb der Klasse der ABSTAND, hier gibt es keinen, also
  // entscheidet die alphabetische Notfallordnung. Mit Hub = 3 fuehrte die Reihe der Vereinigten
  // Staaten „ABQ" (Albuquerque, Klasse 3) und O'Hare stand nicht darin — derselbe Fehler, den
  // der Kommentar an AirportSizeClass fuer Muenchen und Dachau-Groebenried beschreibt. Der
  // Waechter airport-country-floor.test.ts hat ihn beim ersten Lauf gefangen.
  const rank = (a: Airport) => (hubSet.has(a.iata.toLowerCase()) ? 4 : a.sizeClass ?? 0);
  return [...byIata!.values()]
    .filter((a) => a.countryCode === countryCode && serviceable(a))
    .sort((x, y) => rank(y) - rank(x) || x.iata.localeCompare(y.iata))
    .slice(0, n);
}

/** Every airport in the dataset. The hub groups these by country; nothing else needs the whole
 *  set, which is why the module otherwise only exposes slices. */
export function allAirports(): Airport[] {
  build();
  return [...byIata!.values()];
}

export function allAirportPaths(): string[] {
  build();
  return [...byIata!.values()].map(airportPath);
}

export function airportCount(): number {
  build();
  return byIata!.size;
}

/** A place you can actually fly to. Closed fields keep their own page — the code is still
 *  searched — but offering one under "airports in <country>" or "nearby airports" would be a
 *  recommendation, and recommending a runway that is now a housing estate is simply wrong. */
const serviceable = (a: Airport) => a.kind !== "closed";

/** Up to n airports in a country (major HUBS first), for the country-hub airport tier —
 *  gives the airport family real inbound HTML links instead of being sitemap-only. */
export function airportsOf(countryCode: string, n = 6): Airport[] {
  build();
  const hubSet = new Set(HUBS);
  // Rank: curated hub, then plain civil airport, then anything else still in service. Before
  // this the list was unordered beyond the hubs, so a country could lead with an air base.
  const rank = (a: Airport) => (hubSet.has(a.iata.toLowerCase()) ? 2 : a.kind ? 0 : 1);
  return [...byIata!.values()]
    .filter((a) => a.countryCode === countryCode && serviceable(a))
    .sort((a, b) => rank(b) - rank(a))
    .slice(0, n);
}

/** Curated major hubs to pre-render (SSG) — the dataset carries no traffic
 *  figures, so a hand-picked hub list stands in for "busiest". */
const HUBS = [
  "fra", "lhr", "cdg", "ams", "mad", "bcn", "muc", "ist", "dxb", "doh",
  "jfk", "lax", "ord", "atl", "sfo", "mia", "hnd", "nrt", "pek", "pvg",
  "sin", "hkg", "icn", "bkk", "syd", "gru", "jnb", "yyz", "mex", "tun",
];
export function topAirportParams(n: number): { iata: string }[] {
  build();
  const out: { iata: string }[] = [];
  for (const h of HUBS) {
    if (byIata!.has(h)) out.push({ iata: h });
    if (out.length >= n) break;
  }
  return out;
}

/** Nearest airports to a coordinate (great-circle) — for internal linking. */
export function nearbyAirports(lat: number, lon: number, n: number, excludeIata?: string): Airport[] {
  build();
  const R = (d: number) => (d * Math.PI) / 180;
  const ex = excludeIata?.toLowerCase();
  const dist = (a: Airport) => {
    const dLat = R(a.lat - lat);
    const dLon = R(a.lon - lon);
    const x = Math.sin(dLat / 2) ** 2 + Math.cos(R(lat)) * Math.cos(R(a.lat)) * Math.sin(dLon / 2) ** 2;
    return 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  };
  return [...byIata!.values()]
    .filter((a) => a.iata.toLowerCase() !== ex && serviceable(a))
    .map((a) => ({ a, d: dist(a) }))
    .sort((x, y) => x.d - y.d)
    .slice(0, n)
    .map((x) => x.a);
}

// ── City → airport: the missing half of an edge that only ran one way ────────────────────────
//
// The airport page has linked its nearest city since it shipped (nearestCityToCoord, plus a
// mention in the FAQ). The city page linked no airport at all — measured on
// /de/weather/germany/frankfurt-am-main, /de/weather/germany/munich and
// /de/weather/united-kingdom/london: zero links into /airport-weather/*. Somebody reading their
// own city's page had no way to learn that a page with runways, METAR, flight category and a
// wind rose exists for the airport they fly from.
//
// Three decisions are baked in here, each measured against 19,367 worldwide cities
// (lib/nearby-pool) rather than argued:
//
//  • ORDER is size class first, distance second — NOT distance. Distance alone put a gliding
//    field ahead of Munich Airport and two Manhattan heliports ahead of JFK; see
//    AirportSizeClass. It costs reach (≈4,660 airports get an inbound link instead of ≈5,468),
//    and that trade was made deliberately: a chip that names the wrong airport spends the
//    visitor's attention AND the crawl budget on a wrong answer.
//  • RADIUS is 120 km, and every chip carries its distance. 120 km is far for "nearby", which is
//    exactly why the number is rendered: Frankfurt-Hahn is 120 km from Frankfurt and still calls
//    itself Frankfurt, so the honest fix is to show the distance, not to hide the airport. At
//    120 km, 97.4 % of cities get a block (60 km: 81.6 %).
//  • KIND is civil + mixed only — stricter than serviceable(). Air bases, heliports and seaplane
//    bases keep their own pages, but a chip under "nearby airports" on a CITY page is a
//    recommendation to a visitor asking where they fly from, and 1,175 cities were led by one.
//    (The airport page's own nearby list stays on serviceable(): its reader came for aviation.)
export const CITY_AIRPORT_RADIUS_KM = 120;
export const CITY_AIRPORT_LIMIT = 3;
/** What a city with several airports of its own is allowed to show. */
export const CITY_AIRPORT_LIMIT_METRO = 6;
/** How far the EXTRA metropolis slots reach — shorter than the radius the first three use. */
export const CITY_AIRPORT_METRO_RADIUS_KM = 80;
/** Above this, a place is treated as a metropolis that may have more than one airport. Measured
 *  on the worldwide pop>=30k pool: 561 of 19,367 places clear it, and only 90 of those actually
 *  have six qualifying airports within the radius — the higher cap is a ceiling, not a quota. */
export const METRO_MIN_POP = 1_000_000;

/** How many airports a place of this size may list. Three is right for almost everywhere; a
 *  metropolis gets six, because London flies from Heathrow, Gatwick, Stansted AND Luton and a
 *  list of three states, wrongly, that it has three. */
export function cityAirportLimit(pop: number | undefined): number {
  return Number.isFinite(pop) && (pop as number) >= METRO_MIN_POP ? CITY_AIRPORT_LIMIT_METRO : CITY_AIRPORT_LIMIT;
}

export interface NearbyAirport {
  airport: Airport;
  /** Great-circle distance from the city, in km. Rendered on the chip — see above. */
  distanceKm: number;
}

/** A place you can BOOK A FLIGHT from. Narrower than serviceable(): `mixed` stays (Naha and Goa
 *  share a runway with an air force and still sell tickets), everything else that is not a plain
 *  civil airport goes. */
const bookable = (a: Airport) => a.kind === undefined || a.kind === "mixed";

/** Great-circle distance in km. */
function distanceKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const R = (d: number) => (d * Math.PI) / 180;
  const dLat = R(bLat - aLat);
  const dLon = R(bLon - aLon);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(R(aLat)) * Math.cos(R(bLat)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

/**
 * The airports to offer on a CITY page: bookable fields within `radiusKm`, biggest class first
 * and nearest first inside a class, capped at `limit`. Empty where the city has none — the
 * caller renders nothing rather than widening the search, because "nearest airport" with no
 * bound is how you end up recommending a strip 400 km away.
 *
 * Pure and synchronous: it reads the in-process dataset and adds no query and no fetch to the
 * busiest route on the site.
 */
export function cityAirports(
  lat: number,
  lon: number,
  { radiusKm = CITY_AIRPORT_RADIUS_KM, limit = CITY_AIRPORT_LIMIT }: { radiusKm?: number; limit?: number } = {},
): NearbyAirport[] {
  build();
  const out: NearbyAirport[] = [];
  for (const a of byIata!.values()) {
    if (!bookable(a)) continue;
    const d = distanceKm(lat, lon, a.lat, a.lon);
    if (d <= radiusKm) out.push({ airport: a, distanceKm: d });
  }
  // Size class descending, then distance ascending, with a curated hub COUNTING AS class 3.
  //
  // That last clause is not a flourish, it is the fix for a hole in the runway data. O'Hare has
  // no record in airport-runways.json at all, so it derives to class 0 — and Chicago's page
  // listed Gary/Indiana and Lewis University while the world's busiest airport, 26 km away, did
  // not appear at all. HUBS already exists in this module as the hand-picked stand-in for the
  // traffic figures the dataset lacks, so reading it as "at least class 3" costs nothing and
  // repairs the one case where a missing row buries an obvious answer.
  //
  // It was tried the other way first — size, THEN hub as a tie-break inside a class — and that
  // is worse in both directions: it still lost O'Hare (a class-0 hub never reaches the tie-break),
  // and it dragged distant hubs over near neighbours, giving Heilbronn Frankfurt at 111 km ahead
  // of its actual airport, Stuttgart at 50. The price of the version kept here is that Paris
  // leads with Orly rather than CDG and New York with Newark rather than JFK — both real airports
  // of their city, both listed, in an order that is arguable rather than wrong.
  //
  // IATA breaks the last tie so the list is STABLE across renders — two airports at the same
  // class and the same distance would otherwise be free to swap between ISR revalidations.
  const hubSet = new Set(HUBS);
  const rank = (a: Airport) => (hubSet.has(a.iata.toLowerCase()) ? 3 : a.sizeClass ?? 0);
  out.sort(
    (x, y) =>
      rank(y.airport) - rank(x.airport) ||
      x.distanceKm - y.distanceKm ||
      x.airport.iata.localeCompare(y.airport.iata),
  );
  if (limit <= CITY_AIRPORT_LIMIT) return out.slice(0, limit);

  // A metropolis asks for more than three, because it HAS more than three — London flies from
  // Heathrow, Gatwick, Stansted and Luton, and cutting at three said it had exactly three.
  //
  // The extra slots are held to two conditions the first three are not, and both come from
  // reading what they produced without them:
  //   • the field must have a size class. Berlin really does have one airport now, and the
  //     unconditional version padded its row out to six with Strausberg and Schönhagen — a
  //     gliding club and an airfield, neither of them in the runway table at all.
  //   • it must be nearer than METRO_RADIUS_KM. The full 120 km is right for the first three,
  //     because a city may have nothing closer — Frankfurt-Hahn is 103 km out and is genuinely
  //     Frankfurt's second airport. It is wrong for the extras, which exist for cities with a
  //     real CLUSTER, and a cluster is close: at 120 km Paris was handed Rouen and Milan Genoa.
  const head = out.slice(0, CITY_AIRPORT_LIMIT);
  const tail = out
    .slice(CITY_AIRPORT_LIMIT)
    .filter((x) => x.airport.sizeClass !== undefined && x.distanceKm <= CITY_AIRPORT_METRO_RADIUS_KM);
  return [...head, ...tail].slice(0, limit);
}
