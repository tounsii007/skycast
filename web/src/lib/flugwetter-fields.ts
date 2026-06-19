// Typed contract for the Flugwetter (aviation) view's Open-Meteo forecast — the
// SINGLE source of truth for BOTH the variable set the /api/flugwetter route
// requests AND the response shape mapFlugwetter() parses, so the request and the
// parser can never drift apart (mirrors lib/pro-forecast.ts).
//
// Pure types + const field lists, no runtime dependencies, so it is safe to
// import from the server route and the client-side mapper alike.

/** Standard aviation pressure levels (hPa), surface → upper air. The winds-aloft
 *  stack reads each level's wind / temperature / geopotential height / humidity.
 *  Approx pressure altitudes (ISA): 925≈2.5kft, 850≈5kft, 700≈10kft, 500≈18kft,
 *  300≈30kft — but the REAL altitude label comes from geopotential_height. */
export const PRESSURE_LEVELS = [925, 850, 700, 500, 300] as const;
export type PressureLevel = (typeof PRESSURE_LEVELS)[number];

/** Pressure levels that also carry relative humidity (for the icing-band proxy).
 *  Open-Meteo exposes RH on the lower/mid levels where icing actually matters. */
export const RH_LEVELS = [925, 850, 700, 500] as const;
export type RhLevel = (typeof RH_LEVELS)[number];

/** Open-Meteo `current` block fields (instantaneous surface values). */
export const FW_CURRENT_FIELDS = [
  "temperature_2m",
  "dew_point_2m",
  "surface_pressure",
  "pressure_msl",
  "wind_speed_10m",
  "wind_direction_10m",
  "wind_gusts_10m",
  "cloud_cover_low",
  "cloud_cover_mid",
  "cloud_cover_high",
  "visibility",
] as const;

// Per-level hourly fields, expanded for every pressure level. Kept as builders so
// the request string and the response type stay generated from PRESSURE_LEVELS.
const levelFields = (): string[] => {
  const out: string[] = [];
  for (const p of PRESSURE_LEVELS) {
    out.push(`wind_speed_${p}hPa`, `wind_direction_${p}hPa`, `temperature_${p}hPa`, `geopotential_height_${p}hPa`);
  }
  for (const p of RH_LEVELS) out.push(`relative_humidity_${p}hPa`);
  return out;
};

/** Open-Meteo `hourly` series the aviation view needs (next-48h arrays):
 *  surface aviation fields + the per-level winds-aloft / icing inputs. */
export const FW_HOURLY_FIELDS = [
  "temperature_2m",
  "dew_point_2m",
  "relative_humidity_2m",
  "surface_pressure",
  "visibility",
  "cloud_cover_low",
  "cloud_cover_mid",
  "cloud_cover_high",
  "freezing_level_height",
  "wind_speed_10m",
  "wind_direction_10m",
  "wind_gusts_10m",
  "is_day",
  ...levelFields(),
] as const;

export type FwCurrentField = (typeof FW_CURRENT_FIELDS)[number];
export type FwHourlyField = (typeof FW_HOURLY_FIELDS)[number];

/** Open-Meteo returns `null` for an individual sample with no data. */
export type Sample = number | null;

/**
 * The exact Open-Meteo payload the /api/flugwetter route returns. `current`
 * carries the requested scalars plus `time`; `hourly` carries a parallel `time`
 * array plus one nullable-sample array per requested field. The mapped
 * Record<…Field, …> types are derived from the const field lists, so adding a
 * field in one place is a compile error until it is added everywhere.
 */
export interface FwForecastResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  utc_offset_seconds: number;
  elevation?: number;
  current: { time: string; interval?: number } & Record<FwCurrentField, number>;
  hourly: { time: string[] } & Record<FwHourlyField, Sample[]>;
}

/** The Open-Meteo query fragment (`&current=…&hourly=…`) for the aviation set,
 *  built from the typed field lists so the request stays in sync with the
 *  {@link FwForecastResponse} type. */
export function flugwetterQuery(): string {
  return (
    `&current=${FW_CURRENT_FIELDS.join(",")}` +
    `&hourly=${(FW_HOURLY_FIELDS as readonly string[]).join(",")}`
  );
}
