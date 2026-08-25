// SERVER-ONLY (by convention — imports a 521 KB airport dataset; never
// client-bundle). Airport data copied from the airwatch project — IATA-keyed
// { c: countryCode, n: name, la: lat, lo: lon }, ~8.6 k airports worldwide.
import RAW from "@/lib/airports.json";

export interface Airport {
  /** 3-letter IATA code (uppercase). */
  iata: string;
  name: string;
  countryCode: string;
  lat: number;
  lon: number;
}

interface RawAirport {
  c: string;
  n: string;
  la: number;
  lo: number;
}

let byIata: Map<string, Airport> | null = null;
function build(): void {
  if (byIata) return;
  byIata = new Map();
  for (const [iata, a] of Object.entries(RAW as Record<string, RawAirport>)) {
    byIata.set(iata.toLowerCase(), { iata, name: a.n, countryCode: a.c, lat: a.la, lon: a.lo });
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

/** Up to n airports in a country (major HUBS first), for the country-hub airport tier —
 *  gives the airport family real inbound HTML links instead of being sitemap-only. */
export function airportsOf(countryCode: string, n = 6): Airport[] {
  build();
  const hubSet = new Set(HUBS);
  return [...byIata!.values()]
    .filter((a) => a.countryCode === countryCode)
    .sort((a, b) => (hubSet.has(b.iata.toLowerCase()) ? 1 : 0) - (hubSet.has(a.iata.toLowerCase()) ? 1 : 0))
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
    .filter((a) => a.iata.toLowerCase() !== ex)
    .map((a) => ({ a, d: dist(a) }))
    .sort((x, y) => x.d - y.d)
    .slice(0, n)
    .map((x) => x.a);
}
