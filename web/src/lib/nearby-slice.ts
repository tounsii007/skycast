// CLIENT-SAFE half of the "Nearby" logic. The EXPENSIVE worldwide distance scan
// (lib/nearby.ts → nearbyCandidates) pulls in the multi-MB WORLD_CITIES dataset and
// must run server-side (see /api/travel/nearby). This module holds only the CHEAP
// pass — ring-slicing a precomputed candidate list by radius — plus the district
// heuristic and shared types, so a "use client" component can slice the fetched
// candidates per radius without ever bundling WORLD_CITIES.
import type { Destination } from "./travel-data";
import { dedupeRequest } from "./request-dedupe";

const RELAX_COUNT = 6; // when nothing is in-radius, surface this many nearest

// A city SUB-unit ("Stadtkreis"/arrondissement/borough) rather than a standalone
// city — GeoNames lists these as separate entries (e.g. "Paris 19 Buttes-Chaumont",
// "Marseille 13e Arrondissement", "Wien 01"). We keep them, but rank them AFTER
// real cities so a user near Paris sees Versailles/Reims first and the city's own
// districts only as fill / fallback. Heuristic: a standalone 1–2 digit number in
// the name, or an explicit district word.
//
// The `(?!\s*de\s)` guard excludes commemorative DATE town names ("9 de Julio",
// "25 de Mayo", "3 de Febrero") — real Latin-American cities whose name is a date —
// which the bare digit rule would otherwise mis-demote as districts. It still catches
// "Paris 19 Buttes-Chaumont" (19 is not followed by "de") and "Wien 01" (end of name).
const DISTRICT_RE =
  /(?:^|[\s,-])\d{1,2}(?:e|er|ère|ème|º|st|nd|rd|th)?(?!\s*de\s)(?:[\s,.-]|$)|arrondissement|\bbezirk\b|\bdistrict\b|\bborough\b|\bdistrito\b|\bdzielnica\b/i;
/**
 * ZWEI WEITERE FORMEN, nachgetragen am 27.09.2026. Gemeldet war "Stadtteile als Staedte":
 * neben Hamburg standen "Wandsbek", "Hamburg-Nord" und "Marienthal" in der Umgebungsliste,
 * als waeren es eigene Staedte. Alle drei stehen im Pool, weil er ab 30.000 Einwohnern
 * fuehrt und ein Hamburger Bezirk 287.000 bis 411.000 hat.
 *
 * 1. POSITIONALE NAMEN ("Mitte", "Zentrum", "Innenstadt", "Centro") - das Wort benennt eine
 *    Lage, keinen Ort.
 * 2. STADT-HIMMELSRICHTUNG ("Hamburg-Nord", "Koeln-Sued") - eine Stadt, ein Bindestrich,
 *    eine Himmelsrichtung.
 *
 * Beide arbeiten NUR auf dem Namen: der Pool ist ein gepacktes TSV aus Name, Land,
 * Koordinaten und Einwohnerzahl und fuehrt keinen GeoNames-Merkmalscode. Das ist hier
 * vertretbar, weil diese Funktion nichts SPERRT - sie rangiert einen Treffer hinter die
 * echten Staedte. Ein Fehlgriff kostet einen Platz, keine Seite. (Im Index-Tor, wo ein
 * Fehlgriff eine Seite kostet, verlangt dieselbe Regel deshalb zusaetzlich PPLX -
 * siehe lib/seo/robots.ts.)
 *
 * NICHT erkennbar bleiben Bezirke mit gewoehnlichem Eigennamen - "Gallus", "Wandsbek",
 * "Marienthal". Sie sind am Namen von einer Kleinstadt nicht zu unterscheiden, und der Pool
 * traegt nichts, woran man es festmachen koennte. Dafuer braeuchte er den Merkmalscode.
 */
const POSITIONAL_DISTRICT_RE =
  /^(?:mitte|zentrum|stadtmitte|innenstadt|altstadt|centro|centre|center|centrum|midtown|downtown|nordstadt|sudstadt|s\u00fcdstadt|weststadt|oststadt)$/i;
const CITY_COMPASS_RE =
  /^[\p{L}][\p{L}\s.'-]{2,}[-\s](?:nord|s\u00fcd|sued|sud|ost|west|mitte|nordost|nordwest|s\u00fcdost|s\u00fcdwest|north|south|east|central)$/iu;

export function isDistrict(name: string): boolean {
  const n = name.trim();
  return DISTRICT_RE.test(n) || POSITIONAL_DISTRICT_RE.test(n) || CITY_COMPASS_RE.test(n);
}

export interface NearbyCandidate {
  dest: Destination;
  km: number;
}

/**
 * Client-safe fetch of the worldwide nearby candidate list from the server
 * (/api/travel/nearby) — the heavy WORLD_CITIES distance scan runs there, so the
 * multi-MB dataset never enters the client bundle. Compute once per location, then
 * slice cheaply per radius with {@link sliceNearby}. Returns [] on a non-OK
 * response; aborts (location changed) reject as usual so callers can ignore them.
 */
export async function fetchNearbyCandidates(
  lat: number,
  lon: number,
  signal?: AbortSignal,
): Promise<NearbyCandidate[]> {
  const qs = new URLSearchParams({ lat: String(lat), lon: String(lon) });
  const url = `/api/travel/nearby?${qs.toString()}`;
  // Deduped: CitySurroundings ("Umgebung") and NearbyCities ("Städte in der Nähe") both render
  // on the dashboard and both need this exact scan, so it used to run twice per location — and
  // the location itself changes mid-load (anchor → resolved place), which multiplied it again
  // (measured: 6 calls per page load). The scan is expensive server-side, so sharing it matters.
  const data = await dedupeRequest<{ candidates?: NearbyCandidate[] } | null>(
    url,
    async (inner) => {
      const res = await fetch(url, { signal: inner });
      return res.ok ? ((await res.json()) as { candidates?: NearbyCandidate[] }) : null;
    },
    signal,
  );
  return data?.candidates ?? [];
}

/**
 * Distance-RING slice of a candidate list — the CHEAP pass (no distance maths,
 * just a filter). The selected step is the ring `(minKm, radiusKm]`, where
 * `minKm` is the PREVIOUS step (0 for the smallest), so each distance chip
 * reveals DIFFERENT cities at that range instead of repeating the nearest set
 * every time the radius grows (50→0–50 km, 100→50–100 km, …). Works for any
 * location worldwide.
 *
 * Fallbacks keep the tab honest and never blank: if the ring is empty
 * (sparse/remote) it widens to everything within `radiusKm`, then — only if that
 * too is empty — to the nearest {@link RELAX_COUNT} places. A city beyond the
 * radius is never labelled as "within" it. Capped at `max`.
 *
 * `minKm` defaults to 0, so a bare `sliceNearby(cands, r)` is the legacy
 * "within r km" behaviour.
 */
export function sliceNearby(
  candidates: NearbyCandidate[],
  radiusKm: number,
  opts: { minKm?: number; max?: number } = {},
): Destination[] {
  const { minKm = 0, max = 24 } = opts;
  const inRing = candidates.filter((c) => c.km > minKm && c.km <= radiusKm);
  const within = inRing.length > 0 ? inRing : candidates.filter((c) => c.km <= radiusKm);
  const base = within.length > 0 ? within : candidates.slice(0, RELAX_COUNT);
  // Cities first, then city sub-units ("umkreise"). Within each group the distance
  // order is preserved, so real cities lead and the query city's own districts
  // fill in afterwards (or stand in entirely when no full city is in range).
  const cities = base.filter((c) => !isDistrict(c.dest.name));
  const districts = base.filter((c) => isDistrict(c.dest.name));
  return [...cities, ...districts].slice(0, max).map((c) => c.dest);
}
