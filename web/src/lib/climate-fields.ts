// Typed contract for the Historische Wetterdaten (/climate) view's ERA5 archive
// requests. Pure types + const field lists, shared by the /api/climate route and
// the lib/climate mapper so the request and parser can't drift.

/** Full daily set — normals, anomalies, records, degree-days, threshold days. */
export const CLIMATE_DAILY_FULL = [
  "temperature_2m_mean",
  "temperature_2m_max",
  "temperature_2m_min",
  "precipitation_sum",
] as const;

/** Minimal set — only the mean temperature, for the long decadal-trend pull
 *  (keeps that multi-decade payload small). */
export const CLIMATE_DAILY_TEMP = ["temperature_2m_mean"] as const;

export type ClimateDailyField = (typeof CLIMATE_DAILY_FULL)[number];
export type ClimateSet = "full" | "temp";
export type Sample = number | null;

export interface ArchiveResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  /** A given field is present only when requested (Partial), and may be ragged. */
  daily: { time: string[] } & Partial<Record<ClimateDailyField, Sample[]>>;
}

/** The `&daily=…` query fragment for an archive request of the given set. */
export function climateQuery(set: ClimateSet): string {
  const vars = set === "temp" ? CLIMATE_DAILY_TEMP : CLIMATE_DAILY_FULL;
  return `&daily=${(vars as readonly string[]).join(",")}`;
}
