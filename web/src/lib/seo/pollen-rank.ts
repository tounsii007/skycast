import { ACCENTS } from "@/lib/colors";

// Generic grains/m³ banding (Open-Meteo pollen) → a 0–4 risk rank. Shared by the SEO pollen
// page and the AQI/pollen city-list buttons so the colour + rank stay identical.
export function pollenRank(grains: number | undefined | null): number {
  // `!Number.isFinite` guards NaN/±Infinity: without it a NaN reading falls through
  // every `<` comparison (all false) to `return 4`, painting a missing value bright-red
  // "very high" instead of "no data".
  if (grains == null || !Number.isFinite(grains) || grains <= 0) return 0;
  if (grains < 10) return 1;
  if (grains < 30) return 2;
  if (grains < 100) return 3;
  return 4;
}

/** Rank → colour ramp (0 = none/muted → 4 = very high/red). */
export const RANK_COLOR = ["#5b6b8c", ACCENTS.good, ACCENTS.mod, ACCENTS.warn, ACCENTS.bad] as const;
