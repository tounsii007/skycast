// Time-window variants of the city weather page: /weather/<city>/tomorrow,
// /weekend, /14-days, /hourly. Each renders the full city page but leads with a
// variant-specific H1 + summary (and, for tomorrow/weekend, a focused day card).
export type ForecastVariant = "tomorrow" | "weekend" | "14-days" | "hourly";

export const FORECAST_VARIANTS: ForecastVariant[] = ["tomorrow", "weekend", "14-days", "hourly"];

export function isForecastVariant(s: string): s is ForecastVariant {
  return (FORECAST_VARIANTS as string[]).includes(s);
}
