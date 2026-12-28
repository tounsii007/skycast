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
export async function fetchOfficialWarningsResult(
  place: GeoPlace,
  lang: string,
  signal?: AbortSignal,
  /** Der Aufrufer rechnet die abgeleiteten Meldungen selbst (deriveAlerts) und braucht
   *  die des Backends nicht. Spart serverseitig einen Weg zum Java-Backend. */
  derivesLocally = false,
): Promise<WarningResult> {
  if (!place.countryCode) return { status: "unsupported", warnings: [], checkedAt: null };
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
    if (!res.ok) throw new Error("warnings_unavailable");
    const j = (await res.json()) as { warnings?: WeatherAlert[]; status?: string; checkedAt?: string | null };
    if (!Array.isArray(j.warnings)) throw new Error("invalid_warnings");
    const warnings = j.warnings.filter(w => typeof w?.id === "string" && typeof w.title === "string")
      .map(w => ({ ...w, ...localizeWarning(w, lang) }));
    const age = typeof j.checkedAt === "string" ? Date.now() - Date.parse(j.checkedAt) : NaN;
    if (j.status === "ok" && (warnings.length !== j.warnings.length || !(age >= -60_000 && age <= 30 * 60_000))) {
      return { status: warnings.length ? "partial" : "unavailable", checkedAt: null, warnings };
    }
    return {
      status: j.status === "ok" || j.status === "partial" || j.status === "unsupported" ? j.status : "unavailable",
      checkedAt: j.status === "ok" ? j.checkedAt ?? null : null,
      warnings,
    };
  } catch {
    return { status: "unavailable", warnings: [], checkedAt: null };
  }
}

export interface WarningResult {
  status: "loading" | "ok" | "partial" | "unavailable" | "unsupported";
  warnings: WeatherAlert[];
  checkedAt: string | null;
}

/** Compatibility for consumers that only merge warning lists, never infer an all-clear. */
export async function fetchOfficialWarnings(place: GeoPlace, lang: string, signal?: AbortSignal, derivesLocally = false): Promise<WeatherAlert[]> {
  return (await fetchOfficialWarningsResult(place, lang, signal, derivesLocally)).warnings;
}
