import type { WeatherAlert } from "./alerts";
import type { GeoPlace } from "./types";

/**
 * CLIENT-SIDE: ask our own same-origin `/api/warnings` route for OFFICIAL
 * government severe-weather warnings (NWS for the US, Meteoalarm for Europe),
 * resolved server-side to avoid the feeds' missing CORS headers. The place's
 * city/region name is sent so EU warnings can be matched to the user's area.
 * Returns the app's WeatherAlert shape (with a `source` tag) or [].
 */
export async function fetchOfficialWarnings(
  place: GeoPlace,
  signal?: AbortSignal,
): Promise<WeatherAlert[]> {
  if (!place.countryCode) return [];
  const q = new URLSearchParams({
    lat: String(place.latitude),
    lon: String(place.longitude),
    country: place.countryCode,
    name: place.name ?? "",
    admin1: place.admin1 ?? "",
  });
  try {
    const res = await fetch(`/api/warnings?${q.toString()}`, { signal });
    if (!res.ok) return [];
    const j = (await res.json()) as { warnings?: WeatherAlert[] };
    return Array.isArray(j.warnings) ? j.warnings : [];
  } catch {
    return [];
  }
}
