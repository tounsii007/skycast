import type { GeoPlace } from "./types";
import { dedupeRequest } from "./request-dedupe";

interface ReverseGeo {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
  countryName?: string;
  countryCode?: string;
}

/**
 * Rounds a coordinate to ~3 decimals (~110 m / street-block precision) for the
 * reverse-geocode REQUEST only. A city / region name needs nothing finer, and
 * coarsening the value limits how much device precision we leak to the
 * third-party (BigDataCloud) geocoder. The place's own lat/lon stay full
 * precision — only the outgoing request is coarsened.
 */
export function coarsenCoord(n: number): number {
  return Math.round(n * 1000) / 1000;
}

/**
 * Re-fetches a place's name / region / country in `lang` by **reverse-geocoding
 * its coordinates** (BigDataCloud, keyless). This is robust to the script the
 * place is currently stored in — unlike a forward search by name, looking up by
 * lat/lon works even when the saved name is e.g. Greek or Cyrillic. Returns the
 * original place unchanged on any failure, and preserves id/coordinates/timezone
 * so the active forecast and place identity never change. `fetchImpl` is
 * injectable for tests.
 */
export async function reverseLocalizePlace(
  place: GeoPlace,
  lang: string,
  signal?: AbortSignal,
  fetchImpl: typeof fetch = fetch,
): Promise<GeoPlace> {
  const { latitude, longitude } = place;
  if (typeof latitude !== "number" || typeof longitude !== "number") return place;
  try {
    // Same-origin reverse-geocode route (proxies BigDataCloud server-side), so
    // the browser never names a third-party origin. Send coarsened coords (full
    // precision is kept on the place itself).
    const url =
      `/api/revgeo` +
      `?lat=${coarsenCoord(latitude)}&lon=${coarsenCoord(longitude)}` +
      `&lang=${encodeURIComponent(lang)}`;
    // Deduped by full URL (coords + lang): geo-relocalize and CommandSearch both reverse-geocode
    // the active place, so the same lookup ran twice per location change.
    const j = await dedupeRequest<ReverseGeo | null>(
      url,
      async (inner) => {
        const res = await fetchImpl(url, { signal: inner });
        return res.ok ? ((await res.json()) as ReverseGeo) : null;
      },
      signal,
    );
    if (!j) return place;
    const name = j.city || j.locality || j.principalSubdivision || place.name;
    return {
      ...place,
      name,
      admin1: j.principalSubdivision || place.admin1,
      country: j.countryName || place.country,
      countryCode: j.countryCode || place.countryCode,
    };
  } catch {
    return place;
  }
}
