// Typed contracts for the official-warnings subsystem. Each national source has its own raw
// response shape; every resolver normalises to the shared `WeatherAlert` (see lib/types).
import type { WeatherAlert } from "@/lib/types";

/** Official issuing authorities we integrate. Empty array from a resolver = "this source
 *  covers the location and there are no active warnings" (authoritative). `null` = "not
 *  covered / unavailable" → the cascade tries the next source, else derives advisories. */
export type AlertSource = "DWD" | "NWS" | "JMA" | "MeteoAlarm";

export type AlertLocale = "de" | "en" | "fr";

/** A resolver for one authority. Returns normalised alerts, or null when out of coverage. */
export type AlertResolver = (lat: number, lon: number, locale: AlertLocale) => Promise<WeatherAlert[] | null>;

// ── DWD / Bright Sky (Germany) ──────────────────────────────────────────────────────────
export interface BrightSkyAlert {
  id?: string; alert_id?: string;
  severity?: string; event_en?: string; event_de?: string;
  headline_en?: string; headline_de?: string;
  description_en?: string; description_de?: string;
  onset?: string; expires?: string;
}
export interface BrightSkyResponse { alerts?: BrightSkyAlert[] }

// ── NWS / weather.gov (United States) ───────────────────────────────────────────────────
export interface NwsAlertProps {
  event?: string; severity?: string; urgency?: string; certainty?: string;
  headline?: string; description?: string; instruction?: string;
  onset?: string; expires?: string; ends?: string; senderName?: string;
}
export interface NwsFeature { id?: string; properties?: NwsAlertProps }
export interface NwsResponse { features?: NwsFeature[] }

// ── JMA (Japan) ─────────────────────────────────────────────────────────────────────────
export interface JmaWarningItem { code?: string; status?: string }
export interface JmaArea { code?: string; warnings?: JmaWarningItem[] }
export interface JmaAreaType { areas?: JmaArea[] }
export interface JmaWarningResponse {
  reportDatetime?: string; publishingOffice?: string;
  headlineText?: string; areaTypes?: JmaAreaType[];
}

// ── MeteoAlarm (Europe, EUMETNET) ───────────────────────────────────────────────────────
// Access to the position/CAP data needs an EUMETNET re-user endpoint/token — wired via env.
export interface MeteoAlarmProps {
  event?: string; severity?: string; headline?: string; description?: string;
  onset?: string; expires?: string; sender?: string;
}
export interface MeteoAlarmFeature { properties?: MeteoAlarmProps }
export interface MeteoAlarmResponse { features?: MeteoAlarmFeature[] }

/** Bounding box for a source's coverage — a cheap pre-check before any network call. */
export interface BBox { latMin: number; latMax: number; lonMin: number; lonMax: number }
export function inBBox(lat: number, lon: number, b: BBox): boolean {
  return lat >= b.latMin && lat <= b.latMax && lon >= b.lonMin && lon <= b.lonMax;
}

export type { WeatherAlert };
