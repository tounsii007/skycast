// Typed contract for the Langfristige Prognosen (/longrange) view. Two upstreams:
// the 16-day deterministic forecast (api.open-meteo.com) and the 35-day ensemble
// (ensemble-api.open-meteo.com, which returns a control series + …_memberNN
// columns per variable — a variable member count, read dynamically by the mapper).

/** Deterministic 16-day daily fields (the best-estimate spine). */
export const LR_DAILY_FIELDS = [
  "temperature_2m_max",
  "temperature_2m_min",
  "temperature_2m_mean",
  "precipitation_sum",
  "precipitation_probability_max",
  "weather_code",
  "wind_speed_10m_max",
] as const;

/** Ensemble daily base variables (each expands to control + …_memberNN columns). */
export const LR_ENSEMBLE_FIELDS = ["temperature_2m_max", "temperature_2m_min", "precipitation_sum"] as const;

export type LrDailyField = (typeof LR_DAILY_FIELDS)[number];
export type Sample = number | null;

export interface LrForecastResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  daily: { time: string[] } & Partial<Record<LrDailyField, Sample[]>>;
}

/** Ensemble response: `daily` carries `time` plus one array per requested base
 *  variable AND per member (e.g. `temperature_2m_max`, `temperature_2m_max_member01`
 *  …). Keyed loosely because the member count is model-dependent. */
export interface LrEnsembleResponse {
  latitude: number;
  longitude: number;
  timezone: string;
  daily: { time: string[] } & Record<string, Sample[] | string[]>;
}

export function lrForecastQuery(): string {
  return `&daily=${LR_DAILY_FIELDS.join(",")}`;
}
export function lrEnsembleQuery(): string {
  return `&daily=${LR_ENSEMBLE_FIELDS.join(",")}`;
}
