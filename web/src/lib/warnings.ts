import type { WeatherAlert } from "./alerts";
import type { GeoPlace } from "./types";
import { localizeWarning } from "./warn-i18n";

/**
 * CLIENT-SIDE: ask our own same-origin `/api/warnings` route for OFFICIAL
 * government severe-weather warnings (NWS for the US, Meteoalarm for Europe),
 * resolved server-side to avoid the feeds' missing CORS headers. The place's
 * city/region name is sent so EU warnings can be matched to the user's area.
 * The upstream feeds are English-only, so each warning is localized into `lang`
 * here (title from its classified kind + severity level, detail = the area).
 * Returns the app's WeatherAlert shape (with a `source` tag) or [].
 */
export async function fetchOfficialWarnings(
  place: GeoPlace,
  lang: string,
  signal?: AbortSignal,
  /** Der Aufrufer rechnet die abgeleiteten Meldungen selbst (deriveAlerts) und braucht
   *  die des Backends nicht. Spart serverseitig einen Weg zum Java-Backend. */
  derivesLocally = false,
): Promise<WeatherAlert[]> {
  if (!place.countryCode) return [];
  const q = new URLSearchParams({
    lat: String(place.latitude),
    lon: String(place.longitude),
    country: place.countryCode,
    name: place.name ?? "",
    admin1: place.admin1 ?? "",
    ...(derivesLocally ? { derived: "0" } : {}),
  });
  try {
    const res = await fetch(`/api/warnings?${q.toString()}`, { signal });
    if (!res.ok) return [];
    const j = (await res.json()) as { warnings?: WeatherAlert[] };
    if (!Array.isArray(j.warnings)) return [];
    return j.warnings.map((w) => ({ ...w, ...localizeWarning(w, lang) }));
  } catch {
    return [];
  }
}
