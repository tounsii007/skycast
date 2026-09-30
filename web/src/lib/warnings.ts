import type { WeatherAlert } from "./alerts";
import type { GeoPlace } from "./types";
import type { WarnStatus } from "./warnings/types";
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
  // Ohne Laenderkuerzel gibt es keine Quelle, zu der sich routen liesse — das ist eine
  // Aussage ueber die Deckung, nicht ueber einen misslungenen Abruf. Ein Knopf „erneut
  // versuchen" waere hier eine Luege: die zweite Anfrage scheitert an derselben Stelle.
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
    // Unbekannter oder fehlender `status` faellt bewusst auf `unavailable`, nie auf `ok`:
    // eine aeltere oder fremde Antwort darf keine Entwarnung erzeugen.
    return {
      status: j.status === "ok" ? "ok" : j.status === "unsupported" ? "unsupported" : "unavailable",
      checkedAt: j.status === "ok" ? j.checkedAt ?? null : null,
      warnings: j.warnings.map((w) => ({ ...w, ...localizeWarning(w, lang) })),
    };
  } catch {
    return { status: "unavailable", warnings: [], checkedAt: null };
  }
}

export interface WarningResult {
  /** `loading` gibt es nur im Browser, waehrend der Abruf laeuft — die Route kennt ihn nicht.
   *  Die drei anderen kommen aus lib/warnings/types (WarnStatus), siehe dort, warum
   *  `unsupported` und `unavailable` getrennt sind. */
  status: "loading" | WarnStatus;
  warnings: WeatherAlert[];
  checkedAt: string | null;
}

/** Compatibility for consumers that only merge warning lists, never infer an all-clear. */
export async function fetchOfficialWarnings(place: GeoPlace, lang: string, signal?: AbortSignal, derivesLocally = false): Promise<WeatherAlert[]> {
  return (await fetchOfficialWarningsResult(place, lang, signal, derivesLocally)).warnings;
}
