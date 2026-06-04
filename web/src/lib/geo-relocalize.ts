import type { GeoPlace } from "./types";

interface ReverseGeo {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
  countryName?: string;
  countryCode?: string;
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
    const url =
      `https://api.bigdatacloud.net/data/reverse-geocode-client` +
      `?latitude=${latitude}&longitude=${longitude}&localityLanguage=${encodeURIComponent(lang)}`;
    const res = await fetchImpl(url, { signal });
    if (!res.ok) return place;
    const j = (await res.json()) as ReverseGeo;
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
