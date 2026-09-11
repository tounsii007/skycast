// Continent-aware "more comparisons" module for /weather-compare/<a>-vs-<b>.
//
// THE PROBLEM IT REPLACES. CompareView shipped ONE hard-coded array of 32 European cities and
// rendered it unconditionally under the heading "More European comparisons". Measured live on
// 26.08.2026 over 123 sampled comparison pages: the block was present on 123 of 123, and 82 of
// them carried a byte-identical 33-city list. On a pair that has nothing to do with Europe the
// heading was simply false — `mbarara-vs-nansana` (both Uganda) offered the reader "More
// European comparisons".
//
// That is two faults at once. It is duplicate text (the same ~40 words and the same 33 links on
// every page in a 30,000-URL pool), and it is a bad internal link graph: a reader on a Ugandan
// comparison is offered Reykjavik and Vilnius, while Nairobi and Kampala — the comparisons they
// would actually click — are nowhere on the page.
//
// THE FIX. Pick the pool from the PRIMARY city's own continent and say so in the heading. The
// block then differs by continent instead of being constant, and every link is plausibly next
// for the reader who is on that page.
//
// WHY FULL PHRASES AND NOT "More comparisons in {continent}". Several of the 34 languages cannot
// take a continent name as a slot: Hungarian wants the adjective ("további afrikai
// összehasonlítások"), Finnish and the Baltic languages inflect the noun into a locative case
// (Afrikassa / Āfrikā / Afrikoje), Turkish needs the apostrophe before the case suffix
// (Afrika'da), and Catalan needs the elided article (a l'Àfrica). A placeholder would ship
// broken grammar in a third of the corpus, so each language carries seven finished headings.
// The Europe heading is the string CompareView already shipped, so nothing reviewed changes.
import type { Continent } from "@/lib/continents";
import { stableHash } from "./stable-hash";
import type { Dict } from "./compare-faq-i18n";

/** A suggestion pill: canonical English city name + ISO-3166 alpha-2 country code. The name is
 *  slugified into the compare token and localized for display, exactly as before. */
export type SuggestCity = readonly [name: string, countryCode: string];

/**
 * Per-continent suggestion pools. Canonical English names only — CompareView turns each into a
 * COUNTRY-SCOPED token (`uganda_kampala`), so same-name places in different countries (San Jose
 * CR vs US, Queenstown NZ vs ZA) resolve to the intended city rather than to whichever one the
 * bare slug happens to hit.
 */
export const CONTINENT_CITIES: Record<Continent, readonly SuggestCity[]> = {
  // Western Europe plus Switzerland and Great Britain only, in a FIXED order (see CONTINENT_TOP):
  // the six leading entries are what a European pair shows. The 33-capital wall (Reykjavik to
  // Kyiv) was cut on request (11.09.2026). Vienna and Luxembourg are reserves — they move up when
  // a leading city is one of the compared pair or already sits in the country block.
  Europe: [
    ["Paris", "FR"], ["London", "GB"], ["Berlin", "DE"], ["Amsterdam", "NL"], ["Bern", "CH"],
    ["Brussels", "BE"], ["Vienna", "AT"], ["Luxembourg", "LU"],
  ],
  Africa: [
    ["Cairo", "EG"], ["Lagos", "NG"], ["Nairobi", "KE"], ["Johannesburg", "ZA"], ["Cape Town", "ZA"],
    ["Casablanca", "MA"], ["Marrakesh", "MA"], ["Tunis", "TN"], ["Algiers", "DZ"], ["Accra", "GH"],
    ["Addis Ababa", "ET"], ["Dakar", "SN"], ["Abidjan", "CI"], ["Kinshasa", "CD"], ["Luanda", "AO"],
    ["Dar es Salaam", "TZ"], ["Kampala", "UG"], ["Khartoum", "SD"], ["Rabat", "MA"], ["Alexandria", "EG"],
    ["Durban", "ZA"], ["Port Louis", "MU"], ["Windhoek", "NA"], ["Gaborone", "BW"], ["Harare", "ZW"],
    ["Lusaka", "ZM"], ["Maputo", "MZ"], ["Kigali", "RW"], ["Bamako", "ML"], ["Hurghada", "EG"],
    ["Zanzibar", "TZ"], ["Nouakchott", "MR"],
  ],
  Asia: [
    ["Tokyo", "JP"], ["Seoul", "KR"], ["Beijing", "CN"], ["Shanghai", "CN"], ["Hong Kong", "HK"],
    ["Singapore", "SG"], ["Bangkok", "TH"], ["Kuala Lumpur", "MY"], ["Jakarta", "ID"], ["Manila", "PH"],
    ["Hanoi", "VN"], ["Ho Chi Minh City", "VN"], ["Delhi", "IN"], ["Mumbai", "IN"], ["Bangalore", "IN"],
    ["Dhaka", "BD"], ["Karachi", "PK"], ["Lahore", "PK"], ["Colombo", "LK"], ["Kathmandu", "NP"],
    ["Dubai", "AE"], ["Abu Dhabi", "AE"], ["Doha", "QA"], ["Riyadh", "SA"], ["Jeddah", "SA"],
    ["Muscat", "OM"], ["Tehran", "IR"], ["Baghdad", "IQ"], ["Istanbul", "TR"], ["Taipei", "TW"],
    ["Osaka", "JP"], ["Almaty", "KZ"], ["Tashkent", "UZ"], ["Baku", "AZ"],
  ],
  "N.America": [
    ["New York City", "US"], ["Los Angeles", "US"], ["Chicago", "US"], ["Miami", "US"],
    ["San Francisco", "US"], ["Las Vegas", "US"], ["Seattle", "US"], ["Boston", "US"],
    ["Houston", "US"], ["Denver", "US"], ["Toronto", "CA"], ["Vancouver", "CA"], ["Montreal", "CA"],
    ["Calgary", "CA"], ["Mexico City", "MX"], ["Cancun", "MX"], ["Guadalajara", "MX"],
    ["Monterrey", "MX"], ["Havana", "CU"], ["Kingston", "JM"], ["Santo Domingo", "DO"],
    ["San Juan", "PR"], ["Nassau", "BS"], ["Panama City", "PA"], ["San Jose", "CR"],
    ["Guatemala City", "GT"], ["San Salvador", "SV"], ["Managua", "NI"], ["Bridgetown", "BB"],
    ["Port of Spain", "TT"], ["Oranjestad", "AW"], ["Belize City", "BZ"],
  ],
  "S.America": [
    ["Sao Paulo", "BR"], ["Rio de Janeiro", "BR"], ["Brasilia", "BR"], ["Salvador", "BR"],
    ["Fortaleza", "BR"], ["Recife", "BR"], ["Manaus", "BR"], ["Porto Alegre", "BR"],
    ["Curitiba", "BR"], ["Belo Horizonte", "BR"], ["Buenos Aires", "AR"], ["Cordoba", "AR"],
    ["Rosario", "AR"], ["Mendoza", "AR"], ["Santiago", "CL"], ["Valparaiso", "CL"],
    ["Lima", "PE"], ["Cusco", "PE"], ["Arequipa", "PE"], ["Bogota", "CO"], ["Medellin", "CO"],
    ["Cartagena", "CO"], ["Barranquilla", "CO"], ["Quito", "EC"], ["Guayaquil", "EC"],
    ["Caracas", "VE"], ["Montevideo", "UY"], ["Asuncion", "PY"], ["La Paz", "BO"],
    ["Santa Cruz de la Sierra", "BO"], ["Georgetown", "GY"], ["Paramaribo", "SR"],
  ],
  Oceania: [
    ["Sydney", "AU"], ["Melbourne", "AU"], ["Brisbane", "AU"], ["Perth", "AU"], ["Adelaide", "AU"],
    ["Gold Coast", "AU"], ["Canberra", "AU"], ["Hobart", "AU"], ["Darwin", "AU"], ["Cairns", "AU"],
    ["Townsville", "AU"], ["Newcastle", "AU"], ["Auckland", "NZ"], ["Wellington", "NZ"],
    ["Christchurch", "NZ"], ["Queenstown", "NZ"], ["Dunedin", "NZ"], ["Hamilton", "NZ"],
    ["Suva", "FJ"], ["Nadi", "FJ"], ["Port Moresby", "PG"], ["Noumea", "NC"], ["Papeete", "PF"],
    ["Apia", "WS"], ["Port Vila", "VU"], ["Honiara", "SB"],
  ],
  // A country the continent table does not know (and the handful of territories that fall
  // through it) gets the worldwide metros — the same pool the holiday strip draws on.
  Other: [
    ["London", "GB"], ["Paris", "FR"], ["New York City", "US"], ["Tokyo", "JP"], ["Dubai", "AE"],
    ["Singapore", "SG"], ["Sydney", "AU"], ["Istanbul", "TR"], ["Rome", "IT"], ["Barcelona", "ES"],
    ["Bangkok", "TH"], ["Hong Kong", "HK"], ["Los Angeles", "US"], ["Cairo", "EG"],
    ["Cape Town", "ZA"], ["Rio de Janeiro", "BR"], ["Buenos Aires", "AR"], ["Mexico City", "MX"],
    ["Toronto", "CA"], ["Amsterdam", "NL"], ["Berlin", "DE"], ["Moscow", "RU"], ["Mumbai", "IN"],
    ["Seoul", "KR"], ["Shanghai", "CN"], ["Auckland", "NZ"], ["Nairobi", "KE"], ["Lisbon", "PT"],
  ],
};

/** Continents whose pool is a curated top list: shown in pool order (no rotation), capped at
 *  this many pills. Every other continent rotates through its pool with ringPick. */
export const CONTINENT_TOP: Partial<Record<Continent, number>> = { Europe: 6 };

/** The heading for `continent`, read out of the caller's dictionary. The seven phrases per
 *  language live in i18n-extra (COMPARE_CONT_EXTRA) so the table stays off the client. */
export function continentHeading(t: Dict, continent: Continent): string {
  return t(`ccont.${continent}`);
}

/** Stable 32-bit hash of the pair, so every page keeps the same suggestions across crawls. */
export function pairSeed(aToken: string, bToken: string): number {
  return stableHash(aToken, bToken);
}

/**
 * `count` entries from `pool`, starting at a seed-derived offset and wrapping around.
 *
 * A fixed slice would hand every page in a continent the same links — which is exactly the
 * defect this module replaces (82 of 123 sampled pages carried a byte-identical 33-city list).
 * Rotating the window makes the block differ between pairs while staying stable FOR a pair, and
 * it spreads internal link equity across the whole pool instead of piling it on the first N.
 */
export function ringPick<T>(pool: readonly T[], count: number, seed: number): T[] {
  if (pool.length === 0) return [];
  if (pool.length <= count) return pool.slice();
  const start = seed % pool.length;
  return Array.from({ length: count }, (_, i) => pool[(start + i) % pool.length]);
}
