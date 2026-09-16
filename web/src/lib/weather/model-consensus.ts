// Multi-model forecast consensus — turns the blended models' per-metric SPREAD (from
// forecast-blend: temperature/wind/precipitation at the current hour, and optionally wind
// direction) into a transparent 0–100 model-AGREEMENT score. This is deliberately NOT a
// probability: we surface "model agreement 82/100", never "82% sure", because a calibrated
// probability would require verification data we don't have. Pure module (no React / server-only).

import type { ForecastConfidence } from "@/lib/forecast-confidence";
import type { Forecast } from "@/lib/types";

/** Names the card prints for the compared models ("Models include ECMWF, ICON, GFS and GEM").
 *  best_match has none: forecast-blend leaves it out of the spread (in Central Europe it is the
 *  same ICON run as icon_seamless), and the copy names the four models only. */
const MODEL_LABELS: Record<string, string> = {
  ecmwf_ifs025: "ECMWF",
  icon_seamless: "ICON",
  gfs_seamless: "GFS",
  gem_seamless: "GEM",
};

/** The printable names of the models behind the spreads, in blend order. */
export function modelLabels(ids: readonly string[] | undefined): string[] {
  return (ids ?? []).flatMap((id) => (MODEL_LABELS[id] ? [MODEL_LABELS[id]] : []));
}

/** Angular spread of a set of bearings in degrees (0–180): the width of the smallest arc
 *  that contains them all. Wrap-around aware — 350° and 10° span 20°, not 340°. */
export function circularSpread(bearings: number[]): number {
  const xs = bearings.filter((b) => Number.isFinite(b)).map((b) => ((b % 360) + 360) % 360).sort((a, b) => a - b);
  if (xs.length < 2) return 0;
  let maxGap = 0;
  for (let i = 0; i < xs.length; i++) {
    const next = i === xs.length - 1 ? xs[0] + 360 : xs[i + 1];
    maxGap = Math.max(maxGap, next - xs[i]);
  }
  return Math.min(360 - maxGap, 180); // arc containing all points, capped at antipodal
}

export interface ConsensusInput {
  tempSpread?: number; // °C
  windSpread?: number; // km/h
  precipSpread?: number; // mm
  directionSpread?: number; // ° (0–180), e.g. from circularSpread
  /** Forecast lead time in hours (confidence decays with horizon). Default 0 = now. */
  horizonHours?: number;
  /** Model/provider labels backing the blend (provenance + "can we even measure this?"). */
  models: string[];
}

export interface ConsensusMetric {
  key: "temperature" | "wind" | "precipitation" | "direction";
  spread: number;
  score: number; // 0–100 agreement for this metric
  unit: string;
}

export interface ForecastConsensus {
  /** 0–100 MODEL AGREEMENT (not a probability): the lowest metric score, less the horizon penalty. */
  overallScore: number;
  level: ForecastConfidence; // high | medium | low | unknown
  horizonPenalty: number; // points subtracted for lead time
  availableModels: string[];
  metrics: ConsensusMetric[];
}

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
/** spread → 0–100 agreement: 0 spread = 100, `zeroAt` spread or more = 0, linear between. */
const scoreOf = (spread: number, zeroAt: number) => clamp(Math.round(100 * (1 - spread / zeroAt)), 0, 100);

// Per-metric config: unit, and the spread at which agreement hits 0.
const METRICS = {
  temperature: { unit: "°C", zeroAt: 6 },
  precipitation: { unit: "mm", zeroAt: 10 },
  wind: { unit: "km/h", zeroAt: 30 },
  direction: { unit: "°", zeroAt: 90 },
} as const;

/** Classify multi-model agreement. Returns level "unknown" when we can't measure it
 *  (fewer than two models, or no spread signal) so the UI can hide the card.
 *
 *  The WEAKEST metric sets the score, and the score sets the level (decision 16.09.2026). It was a
 *  weighted mean (temperature 0.4, precipitation 0.35, wind 0.2), and a dry hour — two thirds of
 *  all hours — scores precipitation 100 whatever the other models say about anything else. So
 *  "high" came with temperatures 4 °C apart: over 45 cities and 8,085 hours, 79 % of the hours
 *  read "high", and in 10 % of those the temperature range exceeded 3 °C, while the card says the
 *  models "largely agree on current temperature, wind and precipitation". With the weakest metric
 *  deciding, "high" holds for each of the three (81 % high, 15 % medium, 3 % low, together with
 *  the robust four-model spread of forecast-blend). */
export function classifyConsensus(input: ConsensusInput): ForecastConsensus {
  const spreads: Array<[ConsensusMetric["key"], number | undefined]> = [
    ["temperature", input.tempSpread],
    ["precipitation", input.precipSpread],
    ["wind", input.windSpread],
    ["direction", input.directionSpread],
  ];
  const metrics: ConsensusMetric[] = [];
  for (const [key, spread] of spreads) {
    if (spread == null || !Number.isFinite(spread)) continue;
    const cfg = METRICS[key];
    metrics.push({ key, spread: Math.round(spread * 10) / 10, score: scoreOf(spread, cfg.zeroAt), unit: cfg.unit });
  }

  if (input.models.length < 2 || metrics.length === 0) {
    return { overallScore: 0, level: "unknown", horizonPenalty: 0, availableModels: input.models, metrics: [] };
  }

  const weakest = Math.min(...metrics.map((m) => m.score));

  // Confidence decays with lead time; heuristic, capped. 0 h → 0, ~10 days → ~40.
  const horizonPenalty = clamp(Math.round((input.horizonHours ?? 0) / 6), 0, 40);
  const overallScore = clamp(weakest - horizonPenalty, 0, 100);
  const level: ForecastConfidence = overallScore >= 70 ? "high" : overallScore >= 45 ? "medium" : "low";

  return { overallScore, level, horizonPenalty, availableModels: input.models, metrics };
}

/** Model agreement for a forecast's current hour, as the city page shows it. The models are the
 *  ones the spreads were actually taken from — not a fixed list, and not inferred from whether a
 *  spread is truthy, which hid the card whenever the models agreed exactly (spread 0). */
export function consensusFromForecast(
  fc: Pick<Forecast, "tempSpread" | "windSpread" | "precipSpread" | "spreadModels">,
): ForecastConsensus {
  return classifyConsensus({
    tempSpread: fc.tempSpread,
    windSpread: fc.windSpread,
    precipSpread: fc.precipSpread,
    horizonHours: 0,
    models: modelLabels(fc.spreadModels),
  });
}
