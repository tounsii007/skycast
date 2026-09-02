// SERVER-ONLY (by convention — imports a 565 KB airport dataset; never
// client-bundle). Airport data copied from the airwatch project — IATA-keyed
// { c: countryCode, n: name, la: lat, lo: lon }, ~8.6 k airports worldwide,
// plus { k: kind, o: official name } where the place is NOT a plain civil airport.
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
}

interface RawAirport {
  c: string;
  n: string;
  la: number;
  lo: number;
  k?: AirportKind;
  o?: string;
  r?: string;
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
    });
  }
}

export function airportByIata(code: string): Airport | null {
  build();
  return byIata!.get(code.toLowerCase()) ?? null;
}

export function airportPath(a: Airport): string {
  return `/airport-weather/${a.iata.toLowerCase()}`;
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
