import "server-only";
import type { WeatherAlert } from "@/lib/types";
import type { AlertLocale, AlertResolver } from "./types";
import { dwdAlerts, nwsAlerts, jmaAlerts, meteoAlarmAlerts } from "./sources";

export type { AlertLocale } from "./types";
export type { WeatherAlert } from "@/lib/types";

// Any app locale → the nearest alert-text locale the authorities ship (de/en; fr is local).
export function toAlertLocale(l: string): AlertLocale {
  return l === "de" || l === "en" || l === "fr" ? l : "en";
}

// Resolver cascade — the FIRST source that covers the point wins (each returns null fast when
// out of its region, so at most one network call runs). Germany → DWD, USA → NWS, Japan →
// JMA, Europe → MeteoAlarm (when configured). Returns:
//   WeatherAlert[]  official warnings for the location (empty = covered, none active)
//   null            no official source covers this point → caller derives advisories
const CASCADE: AlertResolver[] = [dwdAlerts, nwsAlerts, jmaAlerts, meteoAlarmAlerts];

export async function resolveOfficialAlerts(
  lat: number, lon: number, locale: AlertLocale,
): Promise<WeatherAlert[] | null> {
  for (const resolve of CASCADE) {
    try {
      const alerts = await resolve(lat, lon, locale);
      if (alerts !== null) return alerts; // this source covers the point (authoritative)
    } catch { /* try the next source */ }
  }
  return null;
}
