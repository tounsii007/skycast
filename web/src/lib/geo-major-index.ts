// SERVER-ONLY: imports the 38,509-row OUTLOOK_CITIES table (1.4 MB). Used by /api/geocode.
//
// A second, local source of candidates for the place search, for the two things the upstream
// geocoder cannot do (both measured live on 12.09.2026):
//
//  1. PREFIXES OF BIG CITIES. The geocoder returns its own first N rows and ranks nothing, so a
//     prefix with many small matches never reaches the city a person means: "Pari" → Päri
//     (Estonia), Pari (Tuscany), Parī (Iran) … and no Paris; "Palma" → Palma (Brazil) and no
//     Palma de Mallorca. No re-ranking recovers a row that was never delivered — so we add the
//     large cities whose name starts with the query ourselves.
//  2. TYPOS. "Marbrug", "Hamburgg", "New Yrok" → 0 results. When the upstream answer is empty we
//     look for the closest big-city names (edit distance, transpositions included).
//
// Rows come back in the Open-Meteo result shape the route already speaks, names localized.
import { OUTLOOK_CITIES } from "./outlook-cities";
import { localizedCity, localizedCountry } from "./place-i18n";
import { normalizeName } from "./geo-rank";

/** Same keys as the route's Open-Meteo row type — every key present, some undefined. */
export interface MajorRow {
  id: number | undefined;
  name: string;
  latitude: number;
  longitude: number;
  country: string | undefined;
  country_code: string | undefined;
  admin1: string | undefined;
  timezone: string | undefined;
  population: number | undefined;
  feature_code: string | undefined;
}

interface Entry {
  name: string;
  cc: string;
  lat: number;
  lon: number;
  pop: number;
  key: string;
}

let byPop: Entry[] | null = null;
function entries(): Entry[] {
  if (byPop) return byPop;
  byPop = OUTLOOK_CITIES.map((c) => ({ name: c.name, cc: c.countryCode, lat: c.lat, lon: c.lon, pop: c.pop, key: normalizeName(c.name) }))
    .sort((a, b) => b.pop - a.pop);
  return byPop;
}

/** Localized key per language, built lazily — only the ~270 curated exonyms differ from the
 *  English name, so the map stays tiny. */
const locKeys = new Map<string, Map<Entry, string>>();
function localizedKeys(lang: string): Map<Entry, string> {
  let m = locKeys.get(lang);
  if (m) return m;
  m = new Map();
  for (const e of entries()) {
    if (e.pop < 50_000) break; // exonyms exist only for large cities; the list is pop-sorted
    const loc = localizedCity(e.name, lang, e.cc);
    if (loc && loc !== e.name) m.set(e, normalizeName(loc));
  }
  locKeys.set(lang, m);
  return m;
}

function toRow(e: Entry, lang: string): MajorRow {
  return {
    id: undefined,
    name: localizedCity(e.name, lang, e.cc) || e.name,
    latitude: e.lat,
    longitude: e.lon,
    country: localizedCountry(e.cc, lang, e.cc),
    country_code: e.cc,
    admin1: undefined,
    timezone: undefined,
    population: e.pop,
    feature_code: "PPL",
  };
}

/** Big cities whose name (English or in `lang`) begins with the query. Pop-ordered. */
export function majorPrefixRows(query: string, lang: string, limit = 4, minPop = 100_000): MajorRow[] {
  const q = normalizeName(query);
  if (q.length < 3) return [];
  const loc = localizedKeys(lang);
  const out: MajorRow[] = [];
  for (const e of entries()) {
    if (e.pop < minPop) break;
    if (e.key.startsWith(q) || loc.get(e)?.startsWith(q)) {
      out.push(toRow(e, lang));
      if (out.length >= limit) break;
    }
  }
  return out;
}

/** Optimal-string-alignment distance (Levenshtein + adjacent transposition), with an early exit
 *  once every cell of a row exceeds `max`. */
export function osaDistance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => {
    const row = new Array<number>(b.length + 1).fill(0);
    row[0] = i;
    return row;
  });
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, d[i - 2][j - 2] + 1);
      d[i][j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
  }
  return d[a.length][b.length];
}

/**
 * Closest big-city names to a query that found nothing — the "did you mean" of the search.
 * Compared against the whole name AND against the name cut to the query's length, so a typo in a
 * long name ("New Yrok" → "New York City") is caught as well as one in a short name ("Marbrug").
 */
export function fuzzyMajorRows(query: string, lang: string, limit = 5, minPop = 15_000): MajorRow[] {
  const q = normalizeName(query);
  if (q.length < 4) return [];
  const max = q.length <= 5 ? 1 : 2;
  const loc = localizedKeys(lang);
  const hits: { e: Entry; d: number }[] = [];
  for (const e of entries()) {
    if (e.pop < minPop) break;
    let best = max + 1;
    for (const key of [e.key, loc.get(e)]) {
      if (!key) continue;
      best = Math.min(best, osaDistance(q, key, max));
      if (key.length > q.length) best = Math.min(best, osaDistance(q, key.slice(0, q.length), max));
    }
    if (best <= max) hits.push({ e, d: best });
  }
  hits.sort((a, b) => a.d - b.d || b.e.pop - a.e.pop);
  return hits.slice(0, limit).map((h) => toRow(h.e, lang));
}
