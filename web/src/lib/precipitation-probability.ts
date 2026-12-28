import { fmtPercent } from "./units";

/** Probability on the provider's 0–100 scale. Zero is a reported dry probability. */
export function readPrecipitationProbability(value: unknown): number | null {
  return typeof value === "number" && value >= 0 && value <= 100 ? value : null;
}

export function formatPrecipitationProbability(value: number | null, locale: string): string {
  return value == null ? "—" : fmtPercent(Math.round(value), locale);
}

export function peakPrecipitationProbability(values: readonly (number | null)[]): number | null {
  let peak: number | null = null;
  for (const value of values) {
    if (value != null && (peak == null || value > peak)) peak = value;
  }
  return peak;
}
