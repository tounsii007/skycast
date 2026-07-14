// SERVER-ONLY resolver for the curated vertical lists (ski resorts, beaches) that
// back /ski/<resort> and /beach/<place>. Self-contained slugify (no dependency on
// the 234k world-places dataset) so the vertical pages stay lean.
import { SKI, BEACHES, type Destination } from "@/lib/travel-data";
export type { Destination } from "@/lib/travel-data";

// Letters NFKD does NOT decompose into ASCII + a combining mark — the bare [^a-z0-9]
// filter would turn each into a hyphen ("Gießen"→"gie-en", "Løkken"→"l-kken"). Map them
// to their conventional Latin transliteration so Nordic/German curated names get clean,
// typeable slugs.
const TRANSLIT: Record<string, string> = {
  ß: "ss", ø: "o", æ: "ae", å: "a", œ: "oe", đ: "d", ð: "d", þ: "th", ł: "l", ı: "i",
};

export function curatedSlug(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’'.]/g, "")
    .toLowerCase()
    .replace(/[ßøæåœđðþłı]/g, (c) => TRANSLIT[c] ?? c)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function index(list: Destination[]): Map<string, Destination> {
  const m = new Map<string, Destination>();
  for (const d of list) {
    const s = curatedSlug(d.name);
    if (!m.has(s)) m.set(s, d);
  }
  return m;
}

let skiIdx: Map<string, Destination> | null = null;
let beachIdx: Map<string, Destination> | null = null;

export function resolveSki(slug: string): Destination | null {
  skiIdx ??= index(SKI);
  return skiIdx.get(slug) ?? null;
}

// Famous holiday ISLANDS/REGIONS that people search by name but that aren't a single
// city (so the world-places dataset can't resolve them) and aren't an exact curated-beach
// name either. Mapped to a representative centroid so /best-time-to-visit/<name> works for
// the destinations travellers actually type (bali, mallorca, sardinia, …). The curated
// BEACHES/SKI lists already cover the rest (maldives, tenerife, santorini, phuket, …).
const VACATION_ALIASES: Record<string, Destination> = {
  bali: { name: "Bali", country: "Indonesia", countryCode: "ID", lat: -8.409, lon: 115.189, blurb: "Island of the gods" },
  lombok: { name: "Lombok", country: "Indonesia", countryCode: "ID", lat: -8.65, lon: 116.324, blurb: "Gili islands" },
  mallorca: { name: "Mallorca", country: "Spain", countryCode: "ES", lat: 39.617, lon: 2.987, blurb: "Balearic island" },
  menorca: { name: "Menorca", country: "Spain", countryCode: "ES", lat: 39.95, lon: 4.11, blurb: "Balearic calm" },
  lanzarote: { name: "Lanzarote", country: "Spain", countryCode: "ES", lat: 29.03, lon: -13.63, blurb: "Volcanic Canary" },
  fuerteventura: { name: "Fuerteventura", country: "Spain", countryCode: "ES", lat: 28.36, lon: -14.05, blurb: "Canary dunes" },
  sardinia: { name: "Sardinia", country: "Italy", countryCode: "IT", lat: 40.12, lon: 9.01, blurb: "Emerald coast" },
  sicily: { name: "Sicily", country: "Italy", countryCode: "IT", lat: 37.6, lon: 14.02, blurb: "Mediterranean isle" },
  corsica: { name: "Corsica", country: "France", countryCode: "FR", lat: 42.15, lon: 9.09, blurb: "Île de Beauté" },
  madeira: { name: "Madeira", country: "Portugal", countryCode: "PT", lat: 32.76, lon: -16.96, blurb: "Atlantic garden" },
  azores: { name: "Azores", country: "Portugal", countryCode: "PT", lat: 37.74, lon: -25.67, blurb: "Volcanic Atlantic" },
  goa: { name: "Goa", country: "India", countryCode: "IN", lat: 15.3, lon: 74.08, blurb: "Arabian Sea coast" },
  cyprus: { name: "Cyprus", country: "Cyprus", countryCode: "CY", lat: 34.99, lon: 33.2, blurb: "Sun island" },
  malta: { name: "Malta", country: "Malta", countryCode: "MT", lat: 35.9, lon: 14.5, blurb: "Mediterranean crossroads" },
};

/** Explicit famous-island/region alias ONLY — used as a HIGH-priority match (before the
 *  world-places dataset) so "bali" is Bali, Indonesia, not a same-named town in Rajasthan. */
export function vacationAlias(slug: string): Destination | null {
  return VACATION_ALIASES[slug] ?? null;
}
/** Broad holiday-destination fallback for /best-time-to-visit: the island/region aliases,
 *  then the curated beach and ski lists. Used AFTER the world-places resolver. */
export function resolveVacation(slug: string): Destination | null {
  return VACATION_ALIASES[slug] ?? resolveBeach(slug) ?? resolveSki(slug) ?? null;
}
export function vacationSlugs(): string[] {
  return Object.keys(VACATION_ALIASES);
}
export function resolveBeach(slug: string): Destination | null {
  beachIdx ??= index(BEACHES);
  return beachIdx.get(slug) ?? null;
}
export function skiSlugs(): string[] {
  skiIdx ??= index(SKI);
  return [...skiIdx.keys()];
}

/** The `n` curated destinations of a kind nearest to a coordinate (great-circle),
 *  excluding the origin — powers the "more beaches/resorts nearby" suggestion lists.
 *  Each carries its country so same-named spots stay distinguishable. */
export function nearbyDestinations(kind: "beach" | "ski", lat: number, lon: number, n: number, excludeName?: string): Destination[] {
  const list = kind === "ski" ? SKI : BEACHES;
  const R = (d: number) => (d * Math.PI) / 180;
  const dist = (b: Destination) => {
    const dLat = R(b.lat - lat);
    const dLon = R(b.lon - lon);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(R(lat)) * Math.cos(R(b.lat)) * Math.sin(dLon / 2) ** 2;
    return 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  };
  return list
    .filter((d) => d.name !== excludeName)
    .map((d) => ({ d, km: dist(d) * 6371 }))
    .sort((a, b) => a.km - b.km)
    .slice(0, Math.max(0, n)) // clamp: a negative n must yield [], not slice-from-the-end
    .map((x) => x.d);
}
export function beachSlugs(): string[] {
  beachIdx ??= index(BEACHES);
  return [...beachIdx.keys()];
}
