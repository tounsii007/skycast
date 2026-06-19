// Typed contract for the Unwetter-Zentrale (severe) view's Open-Meteo forecast —
// the SINGLE source of truth for BOTH the variable set /api/severe requests AND
// the response shape mapSevere() parses (mirrors lib/pro-forecast.ts /
// flugwetter-fields.ts). Pure types + const field lists, no runtime deps.

/** `current` scalars. lightning_potential is a DWD-ICON specific and may be null. */
export const SEV_CURRENT_FIELDS = [
  "temperature_2m",
  "apparent_temperature",
  "weather_code",
  "cape",
  "lightning_potential",
  "wind_gusts_10m",
  "wind_speed_10m",
  "wind_direction_10m",
  "freezing_level_height",
] as const;

/** Hourly series (next-48h) feeding the outlook, hazard matrix and timeline. */
export const SEV_HOURLY_FIELDS = [
  "cape",
  "wind_gusts_10m",
  "precipitation",
  "precipitation_probability",
  "weather_code",
  "freezing_level_height",
  "wind_speed_10m",
  "wind_direction_10m",
  "wind_speed_500hPa",
  "wind_direction_500hPa",
  "apparent_temperature",
  "temperature_2m",
  "lightning_potential",
  "is_day",
] as const;

/** 15-minute series for the 0-120 min precipitation nowcast. */
export const SEV_MINUTELY_FIELDS = [
  "precipitation",
  "weather_code",
  "snowfall",
] as const;

/** Daily aggregates (heat/cold/flood headline numbers). */
export const SEV_DAILY_FIELDS = [
  "apparent_temperature_max",
  "apparent_temperature_min",
  "precipitation_sum",
  "wind_gusts_10m_max",
  "weather_code",
] as const;

export type SevCurrentField = (typeof SEV_CURRENT_FIELDS)[number];
export type SevHourlyField = (typeof SEV_HOURLY_FIELDS)[number];
export type SevMinutelyField = (typeof SEV_MINUTELY_FIELDS)[number];
export type SevDailyField = (typeof SEV_DAILY_FIELDS)[number];

export type Sample = number | null;

export interface SevForecastResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  utc_offset_seconds: number;
  current: { time: string } & Record<SevCurrentField, number>;
  hourly: { time: string[] } & Record<SevHourlyField, Sample[]>;
  minutely_15?: { time: string[] } & Record<SevMinutelyField, Sample[]>;
  daily: { time: string[] } & Record<SevDailyField, Sample[]>;
}

/** The Open-Meteo query fragment for the severe variable set. */
export function severeQuery(): string {
  return (
    `&current=${SEV_CURRENT_FIELDS.join(",")}` +
    `&hourly=${SEV_HOURLY_FIELDS.join(",")}` +
    `&minutely_15=${SEV_MINUTELY_FIELDS.join(",")}` +
    `&daily=${SEV_DAILY_FIELDS.join(",")}`
  );
}
