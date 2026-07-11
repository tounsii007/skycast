// Typed contract for the Pro board's Open-Meteo forecast — the SINGLE source of
// truth for BOTH the field set the /api/pro route requests AND the response shape
// getProfessional() parses, so the request and the parser can never drift apart.
//
// Pure types + const field lists, no runtime dependencies, so it is safe to import
// from the server route (web/src/app/api/pro/route.ts) and the client-side mapper
// (web/src/lib/professional.ts) alike.

/** Open-Meteo `current` block fields the Pro board needs (instantaneous values). */
export const PRO_CURRENT_FIELDS = [
  "temperature_2m",
  "wind_speed_10m",
  "wind_direction_10m",
  "wind_gusts_10m",
  "cloud_cover",
  // Low-level cloud fraction: the deck that actually forms a flight ceiling, so
  // the aviation estimate can reason about a ceiling instead of total cover.
  "cloud_cover_low",
] as const;

/** Open-Meteo `hourly` series the Pro board needs (next-48h arrays). */
export const PRO_HOURLY_FIELDS = [
  "shortwave_radiation",
  "wind_speed_120m",
  "wind_direction_10m",
  "visibility",
  "precipitation",
  "temperature_2m",
  "relative_humidity_2m",
  "dew_point_2m",
  "vapour_pressure_deficit",
  "uv_index",
  "cape",
  "precipitation_probability",
  "wind_gusts_10m",
  "is_day",
  // Garden / agronomy: root-zone soil moisture (m³/m³, 3–9 cm) drives the "water
  // today?" verdict, and 6 cm soil temperature (seed depth) drives "sowing possible?".
  "soil_moisture_3_to_9cm",
  "soil_temperature_6cm",
] as const;

/** Open-Meteo `daily` aggregates the Pro board needs. */
export const PRO_DAILY_FIELDS = [
  "shortwave_radiation_sum",
  "et0_fao_evapotranspiration",
  "temperature_2m_min",
  "temperature_2m_max",
  "precipitation_sum",
  "uv_index_max",
] as const;

export type ProCurrentField = (typeof PRO_CURRENT_FIELDS)[number];
export type ProHourlyField = (typeof PRO_HOURLY_FIELDS)[number];
export type ProDailyField = (typeof PRO_DAILY_FIELDS)[number];

/** Open-Meteo returns `null` for an individual hourly/daily sample with no data. */
export type Sample = number | null;

/**
 * The exact Open-Meteo payload the /api/pro route returns. `current` carries the
 * requested scalar fields plus `time`; `hourly`/`daily` carry a parallel `time`
 * array plus one nullable-sample array per requested field. The mapped
 * `Record<…Field, …>` types are derived from the const field lists above, so
 * adding a field in one place is a compile error until it is added everywhere.
 */
export interface ProForecastResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  utc_offset_seconds: number;
  current: { time: string; interval?: number } & Record<ProCurrentField, number>;
  hourly: { time: string[] } & Record<ProHourlyField, Sample[]>;
  daily: { time: string[] } & Record<ProDailyField, Sample[]>;
}

/** The Open-Meteo query fragment (`&current=…&hourly=…&daily=…`) for the Pro
 *  variable set, built from the typed field lists so the request stays in sync
 *  with {@link ProForecastResponse}. */
export function proForecastQuery(): string {
  return (
    `&current=${PRO_CURRENT_FIELDS.join(",")}` +
    `&hourly=${PRO_HOURLY_FIELDS.join(",")}` +
    `&daily=${PRO_DAILY_FIELDS.join(",")}`
  );
}
