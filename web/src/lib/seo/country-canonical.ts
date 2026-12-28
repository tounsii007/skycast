import { COUNTRIES_STATIC } from "@/lib/seo/countries-static";
import { countrySlugFromCode } from "@/lib/slug";
import { RETIRED_COUNTRY_SLUGS } from "@/lib/region-names";

/**
 * The two directions of the country-slug alias problem, in one dependency-free module.
 *
 * The place store indexes ~30 countries under a different English name than Intl gives us —
 * "turkey" vs "turkiye", "the-netherlands" vs "netherlands", "ivory-coast" vs "cote-divoire",
 * "hong-kong" vs "hong-kong-sar-china". Links, canonical tags and the sitemap all emit the Intl
 * form; /resolve only knows the store's. Both directions therefore have to exist, and both are
 * pure lookups over the bundled roster — no API call, nothing that can time out.
 *
 * This lives apart from lib/db/seo (which still re-exports it, so nothing else moved) because it
 * is pure data: the sitemap chunk route needs it, and pulling the whole place-data layer into a
 * unit test just to canonicalise a slug meant the tests had to mock it, which in turn meant the
 * real mapping was never what got tested. COUNTRIES_STATIC is ~22 KB and lib/slug is client-safe,
 * so importing this costs nothing.
 */
const CANONICAL_COUNTRY_SLUG = new Map<string, string>();
const STORE_COUNTRY_SLUG = new Map<string, string>();
for (const c of COUNTRIES_STATIC) {
  const canonical = countrySlugFromCode(c.cc);
  if (canonical && canonical !== c.slug) {
    CANONICAL_COUNTRY_SLUG.set(c.slug, canonical);
    STORE_COUNTRY_SLUG.set(canonical, c.slug);
  }
}

// Retired canonicals re-key exactly like a store spelling does, so the 301 machinery below needs
// no special case. The table and the reasoning live in lib/region-names, next to the pin that
// caused the retirement — see RETIRED_COUNTRY_SLUGS.
for (const [retired, current] of RETIRED_COUNTRY_SLUGS) CANONICAL_COUNTRY_SLUG.set(retired, current);

/** The canonical form of a country slug; unknown slugs pass through unchanged. */
export function canonicalCountrySlug(slug: string): string {
  return CANONICAL_COUNTRY_SLUG.get(slug) ?? slug;
}

/** The slug the PLACE STORE indexes this country under, given the canonical (Intl) slug the site
 *  links — "turkiye" → "turkey", "netherlands" → "the-netherlands", "cote-divoire" → "ivory-coast".
 *  Undefined when the two agree (the other ~218 countries) or the slug is not a country. */
export function storeCountrySlug(slug: string): string | undefined {
  return STORE_COUNTRY_SLUG.get(slug);
}

/**
 * Route families whose SECOND path segment is a COUNTRY — the only paths that may be re-keyed.
 *
 * This used to be a shape rule ("3+ segments"), and the shape rule is wrong in one direction each
 * way. It rewrote /climate/<CITY>/<sub>, where segment 2 is a city: the climate-change dashboard
 * is per-city, and the four Hong Kong pages went into the sitemap as
 * /climate/hong-kong-sar-china/{future,heat-risk,rainfall-change,temperature-change} while every
 * one of them canonicalises to /climate/hong-kong/… — four of the 40 "non-canonical page in
 * sitemap" findings in the Ahrefs crawl of 31.08.2026, caused by the fix rather than found by it.
 * And it skipped the two-segment country hubs, where /country/turkey answers 200 and names
 * /country/turkiye as its canonical, so the alias stayed a live duplicate.
 *
 * Both lists are therefore explicit. They were read off the LIVE sitemap on 31.08.2026 (every
 * category fetched, first path segment and segment count tabulated), not guessed:
 *   • MULTI — /<view>/<country>/<place…>: the /weather tree (cities, region hubs, the 4-segment
 *     shadowed twins) and every per-place vertical.
 *   • HUB — /<view>/<country> and nothing further.
 * Anything absent is left alone on purpose, and the two that most need to stay absent are
 * /climate/<city> and /climate-risk/<city> (per-CITY, and "hong-kong" is a city slug), and
 * /best-time-to-visit/<slug>, whose 4.000 sitemap entries are cities though the route also serves
 * countries. A place named like a country — Turkey, North Carolina — is unreachable either way:
 * it never sits at segment 2 of a MULTI family.
 */
const COUNTRY_AT_2_MULTI = new Set([
  "weather",
  "air-quality",
  "air-quality-history",
  "faq",
  "farming-weather",
  "fire-weather",
  "flood-risk",
  "forecast-confidence",
  "heat-stress",
  "long-range-forecast",
  "mountain-weather",
  "outdoor-weather",
  "pollen",
  "rain-nowcast",
  "river-weather",
  "soaring-weather",
  "solar-weather",
  "surf-weather",
  "uv-index",
  "weather-history",
  "wind-energy",
]);

/** Exportiert fuer subhub-vocab.test.ts: die Proxy-Sonde fuehrt dieselbe Liste und darf nicht
 *  davon abweichen — „Segment 2 ist ein Land" ist in beiden Faellen dieselbe Aussage. */
export const COUNTRY_AT_2_HUB = new Set(["country", "best-weather", "severe-weather", "weather-records"]);

/**
 * Die REISE-UNTERHUBS: `/<view>/country/<slug>` — das Land steht an Segment 3, nicht an 2.
 *
 * Diese Familie fehlte, und das kostete einen Soft-404 je abweichender Schreibweise. Die Seiten
 * loesen ueber `countryCcFromSlug` auf, also ueber den Intl-Slug; der Ortsspeicher indexiert ~30
 * Laender unter einem anderen englischen Namen, und genau diese Adressen sind im Umlauf. Gemessen
 * am 04.10.2026 am Dev-Server, VOR dieser Zeile:
 *
 *     /beach-weather/country/turkey            200   205.014 B   0 h1
 *     /event-weather/country/the-netherlands   200   204.209 B   0 h1
 *     /beach-weather/country/turkiye           200   250.188 B   1 h1   (der kanonische Zwilling)
 *
 * Ein 404 waere hier falsch: der Slug IST ein Land, nur in der anderen Schreibweise — dieselbe
 * Lage, die fuer /country/turkey und /weather/turkey/<ort> seit dem 31.08.2026 ein 301 ist. Die
 * Regel hier eingetragen heilt wieder beide Haelften auf einmal (echter 301 durch den Proxy, und
 * `wouldRedirect()` haelt die alte Adresse aus der Sitemap).
 */
const COUNTRY_AT_3_SUBHUB = new Set([
  "airport-weather",
  "beach-weather",
  "best-time-to-visit",
  "event-weather",
  "mountains",
  "ski-weather",
  "surf-spots",
]);

/**
 * Whether segment 2 of this path is a country slug (and may therefore be re-keyed).
 *
 * A MULTI family needs the trailing place segment to be there. /weather/turkey with nothing after
 * it is genuinely ambiguous — resolveCityPath maps a bare slug to the most populous city of that
 * name, so it may well be Turkey, North Carolina — and an ambiguous path is one to leave alone.
 */
function hasCountryAtSegment2(seg: string[]): boolean {
  if (seg.length >= 4) return COUNTRY_AT_2_MULTI.has(seg[1]);
  if (seg.length === 3) return COUNTRY_AT_2_HUB.has(seg[1]);
  return false;
}

/** `/<view>/country/<slug>` und nichts weiter — das Land steht an Segment 3. */
function hasCountryAtSegment3(seg: string[]): boolean {
  return seg.length === 4 && seg[2] === "country" && COUNTRY_AT_3_SUBHUB.has(seg[1]);
}

/** Das Segment, das ein Land traegt — oder 0, wenn dieser Pfad keines traegt. */
function countrySegment(seg: string[]): 0 | 2 | 3 {
  if (hasCountryAtSegment3(seg)) return 3;
  if (hasCountryAtSegment2(seg)) return 2;
  return 0;
}

/**
 * Re-key a PATH's country segment onto the slug the target page canonicalises to.
 *
 * Note the index: "/weather/turkey/x".split("/") is ["", "weather", "turkey", "x"], so the country
 * is at 2. Writing 1 there silently rewrote nothing at all, which the tests caught.
 *
 * The path must be un-prefixed. A /<lang>/ path is the caller's job to split — the proxy already
 * knows its own locale set, and importing one here would put the whole i18n surface behind a
 * module whose point is that it is pure data.
 */
export function canonicalCountryPath(path: string): string {
  const seg = path.split("/");
  const at = countrySegment(seg);
  if (at === 0) return path;
  const canonical = canonicalCountrySlug(seg[at]);
  if (canonical === seg[at]) return path;
  seg[at] = canonical;
  return seg.join("/");
}
