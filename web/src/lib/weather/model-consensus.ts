// Multi-model forecast consensus — turns the blended models' per-metric SPREAD (from
// forecast-blend: temperature/wind/precipitation, and optionally wind direction) into a
// transparent 0–100 model-AGREEMENT score. This is deliberately NOT a probability: we
// surface "model agreement 82/100", never "82% sure", because a calibrated probability
// would require verification data we don't have. Pure module (no React / server-only).

import { confidenceFromSpread, type ForecastConfidence } from "@/lib/forecast-confidence";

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
  /** 0–100 MODEL AGREEMENT (not a probability). */
  overallScore: number;
  level: ForecastConfidence; // high | medium | low | unknown
  horizonPenalty: number; // points subtracted for lead time
  availableModels: string[];
  metrics: ConsensusMetric[];
}

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
/** spread → 0–100 agreement: 0 spread = 100, `zeroAt` spread or more = 0, linear between. */
const scoreOf = (spread: number, zeroAt: number) => clamp(Math.round(100 * (1 - spread / zeroAt)), 0, 100);

// Per-metric config: unit, the spread at which agreement hits 0, and blend weight.
const METRICS = {
  temperature: { unit: "°C", zeroAt: 6, weight: 0.4 },
  precipitation: { unit: "mm", zeroAt: 10, weight: 0.35 },
  wind: { unit: "km/h", zeroAt: 30, weight: 0.2 },
  direction: { unit: "°", zeroAt: 90, weight: 0.05 },
} as const;

/** Classify multi-model agreement. Returns level "unknown" when we can't measure it
 *  (fewer than two models, or no spread signal) so the UI can hide the card. */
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

  // Weighted mean of the available metric scores (weights renormalized over what's present).
  const totalW = metrics.reduce((s, m) => s + METRICS[m.key].weight, 0);
  const weighted = metrics.reduce((s, m) => s + m.score * METRICS[m.key].weight, 0) / totalW;

  // Confidence decays with lead time; heuristic, capped. 0 h → 0, ~10 days → ~40.
  const horizonPenalty = clamp(Math.round((input.horizonHours ?? 0) / 6), 0, 40);
  const overallScore = clamp(Math.round(weighted - horizonPenalty), 0, 100);

  // Level: if temperature is the only signal, defer to the shared classifier so the badge
  // matches the rest of the app; otherwise band the composite score.
  let level: ForecastConfidence;
  if (metrics.length === 1 && metrics[0].key === "temperature") {
    level = confidenceFromSpread(input.tempSpread);
  } else {
    level = overallScore >= 70 ? "high" : overallScore >= 45 ? "medium" : "low";
  }

  return { overallScore, level, horizonPenalty, availableModels: input.models, metrics };
}
