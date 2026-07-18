// ISO 3166-1 alpha-2 → continent bucket. Used to spread the "best weather worldwide"
// ranking across the globe: a pure top-N by score clusters in whatever region has the
// season's nicest weather (e.g. the Mediterranean / Middle East in July), so we
// round-robin by continent instead. Transcontinental countries are placed by where
// this app's curated cities sit (RU → Europe, TR → Asia). Unknown codes fall to "Other",
// which is treated as its own bucket so nothing is ever dropped.
export type Continent = "Europe" | "Africa" | "N.America" | "S.America" | "Asia" | "Oceania" | "Other";

const MAP: Record<string, Continent> = {
  // Europe
  AD: "Europe", AL: "Europe", AT: "Europe", BA: "Europe", BE: "Europe", BG: "Europe",
  BY: "Europe", CH: "Europe", CY: "Europe", CZ: "Europe", DE: "Europe", DK: "Europe",
  EE: "Europe", ES: "Europe", FI: "Europe", FR: "Europe", GB: "Europe", GR: "Europe",
  HR: "Europe", HU: "Europe", IE: "Europe", IS: "Europe", IT: "Europe", LI: "Europe",
  LT: "Europe", LU: "Europe", LV: "Europe", MC: "Europe", MD: "Europe", ME: "Europe",
  MK: "Europe", MT: "Europe", NL: "Europe", NO: "Europe", PL: "Europe", PT: "Europe",
  RO: "Europe", RS: "Europe", RU: "Europe", SE: "Europe", SI: "Europe", SK: "Europe",
  SM: "Europe", UA: "Europe", VA: "Europe", XK: "Europe",
  // Africa
  AO: "Africa", BF: "Africa", BI: "Africa", BJ: "Africa", BW: "Africa", CD: "Africa",
  CF: "Africa", CG: "Africa", CI: "Africa", CM: "Africa", CV: "Africa", DJ: "Africa",
  DZ: "Africa", EG: "Africa", ER: "Africa", ET: "Africa", GA: "Africa", GH: "Africa",
  GM: "Africa", GN: "Africa", GQ: "Africa", GW: "Africa", KE: "Africa", KM: "Africa",
  LR: "Africa", LS: "Africa", LY: "Africa", MA: "Africa", MG: "Africa", ML: "Africa",
  MR: "Africa", MU: "Africa", MW: "Africa", MZ: "Africa", NA: "Africa", NE: "Africa",
  NG: "Africa", RE: "Africa", RW: "Africa", SC: "Africa", SD: "Africa", SL: "Africa", SN: "Africa",
  SO: "Africa", SS: "Africa", ST: "Africa", SZ: "Africa", TD: "Africa", TG: "Africa",
  TN: "Africa", TZ: "Africa", UG: "Africa", ZA: "Africa", ZM: "Africa", ZW: "Africa",
  // North America (incl. Central America + Caribbean)
  AG: "N.America", AW: "N.America", BB: "N.America", BM: "N.America", BS: "N.America",
  BZ: "N.America", CA: "N.America", CR: "N.America", CU: "N.America", CW: "N.America",
  DM: "N.America", DO: "N.America", GD: "N.America", GL: "N.America", GT: "N.America",
  HN: "N.America", HT: "N.America", JM: "N.America", KN: "N.America", LC: "N.America",
  MX: "N.America", NI: "N.America", PA: "N.America", PR: "N.America", SV: "N.America",
  TT: "N.America", US: "N.America", VC: "N.America",
  // South America
  AR: "S.America", BO: "S.America", BR: "S.America", CL: "S.America", CO: "S.America",
  EC: "S.America", GY: "S.America", PE: "S.America", PY: "S.America", SR: "S.America",
  UY: "S.America", VE: "S.America",
  // Asia (incl. Middle East)
  AE: "Asia", AF: "Asia", AM: "Asia", AZ: "Asia", BD: "Asia", BH: "Asia", BN: "Asia",
  BT: "Asia", CN: "Asia", GE: "Asia", HK: "Asia", ID: "Asia", IN: "Asia", IQ: "Asia",
  IR: "Asia", JO: "Asia", JP: "Asia", KG: "Asia", KH: "Asia", KP: "Asia", KR: "Asia",
  KW: "Asia", KZ: "Asia", LA: "Asia", LB: "Asia", LK: "Asia", MM: "Asia", MN: "Asia",
  MO: "Asia", MV: "Asia", MY: "Asia", NP: "Asia", OM: "Asia", PH: "Asia", PK: "Asia",
  QA: "Asia", SA: "Asia", SG: "Asia", SY: "Asia", TH: "Asia", TJ: "Asia", TL: "Asia",
  TM: "Asia", TR: "Asia", TW: "Asia", UZ: "Asia", VN: "Asia", YE: "Asia",
  // Oceania
  AU: "Oceania", FJ: "Oceania", NC: "Oceania", NZ: "Oceania", PF: "Oceania",
  PG: "Oceania", SB: "Oceania", TO: "Oceania", VU: "Oceania", WS: "Oceania",
};

export function continentOf(countryCode: string): Continent {
  return MAP[countryCode?.toUpperCase()] ?? "Other";
}

/** Re-order a list so consecutive entries alternate CONTINENTS. Curated source lists are
 *  Europe-heavy at the front, so a rate-limited / partial data load would only cover the
 *  European prefix; interleaving guarantees the FIRST items already span the globe. */
export function interleaveByContinent<T>(items: T[], cc: (x: T) => string): T[] {
  const buckets = new Map<Continent, T[]>();
  for (const it of items) {
    const c = continentOf(cc(it));
    const b = buckets.get(c);
    if (b) b.push(it);
    else buckets.set(c, [it]);
  }
  const lists = [...buckets.values()];
  const out: T[] = [];
  for (let i = 0; out.length < items.length; i++) {
    let any = false;
    for (const b of lists) if (i < b.length) { out.push(b[i]); any = true; }
    if (!any) break;
  }
  return out;
}

/** From a score-SORTED list, pick up to `limit` items that TOUR the globe: best of each
 *  continent first, then the next best, and so on (round-robin), capping each country so
 *  one nation can't fill a continent. Keeps a seasonal best-region from monopolising the list. */
export function pickAcrossContinents<T>(sorted: T[], cc: (x: T) => string, limit: number, perCountryCap = 2): T[] {
  const buckets = new Map<Continent, T[]>();
  for (const it of sorted) {
    const c = continentOf(cc(it));
    const b = buckets.get(c);
    if (b) b.push(it);
    else buckets.set(c, [it]);
  }
  const lists = [...buckets.values()];
  const cursor = new Array(lists.length).fill(0);
  const perCountry = new Map<string, number>();
  const out: T[] = [];
  let advanced = true;
  while (out.length < limit && advanced) {
    advanced = false;
    for (let i = 0; i < lists.length && out.length < limit; i++) {
      while (cursor[i] < lists[i].length) {
        const it = lists[i][cursor[i]++];
        const code = (cc(it) || "").toUpperCase();
        const n = perCountry.get(code) ?? 0;
        if (n >= perCountryCap) continue;
        perCountry.set(code, n + 1);
        out.push(it);
        advanced = true;
        break;
      }
    }
  }
  return out;
}
