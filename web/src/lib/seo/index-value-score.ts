// Dynamic Index Value Score — decides how much SEO value a page (primarily a city) really
// has, so we index/link/sitemap by VALUE, not merely by technical availability. This is a
// PURE, additive layer: it does not remove or replace the existing population/flag gate
// (locations.cityIsIndexable, db/seo indexable WHERE). It computes a score → tier → decision.
//
// WIRED (do not mistake this for dead code): `indexDecision` is consumed by the per-city
// robots gate in seo/robots.ts (cityIndexRobots/cityDataRobots), which deliberately honours
// ONLY the hard `isShadowed` → tier-D signal today. The full score is NOT yet flipped onto
// the primary index decision on purpose: with only population + shadow signals available at
// request time (no GSC demand/history), the default weights would noindex everything under
// ~33k population — a large ranking regression. The demand-driven half (retire zero-impression
// pages after a grace window; re-tune weights from real CTR) unlocks once the GSC store + cron
// land — see seo-dashboard. Until then the proxies below keep the score meaningful for the
// admin audit trail and internal-link priority without risking live rankings.
//
// No server-only import (usable in tests + client). Signals that need real field data
// (GSC search demand, historical performance) are OPTIONAL; before we have them we derive a
// sensible proxy from population + curation so the score still discriminates.

export type IndexTier = "A" | "B" | "C" | "D";

/** Raw place attributes we can read today from the `places` row + curation lists. Everything
 *  performance-related is optional (filled from GSC later). */
export interface PlaceValueInput {
  population: number;
  /** GeoNames feature code (PPLC = capital, PPLA = admin1 seat, PPLA2/3/4 = lower seats). */
  featureCode?: string;
  /** Hand-curated place (curated city / compare pick / vacation slug). */
  curated?: boolean;
  isShadowed?: boolean;
  tourism?: { ski?: boolean; beach?: boolean; nationalPark?: boolean; airport?: boolean };
  /** 0–100 signals from GSC/analytics — omit until available (proxied from population). */
  searchDemand?: number;
  historicalPerformance?: number;
  internalLinks?: number;
  /** 0–100 — how complete the data coverage is (models, air, climate). Default high. */
  dataCompleteness?: number;
  /** 0–100 — how distinct this page's content is vs. siblings. */
  contentUniqueness?: number;
  /** 0–100 — seasonal search relevance right now (ski in winter, beach in summer). */
  seasonalRelevance?: number;
  /** 0–100 penalties. */
  duplicationPenalty?: number;
  lowDemandPenalty?: number;
}

/** Normalized 0–100 sub-scores that feed the weighted total. */
export interface IndexValueSignals {
  populationScore: number;
  administrativeScore: number;
  tourismScore: number;
  searchDemandScore: number;
  dataCompletenessScore: number;
  contentUniquenessScore: number;
  internalLinkScore: number;
  historicalPerformanceScore: number;
  seasonalScore: number;
  duplicationPenalty: number;
  lowDemandPenalty: number;
}

export interface IndexWeights {
  population: number;
  administrative: number;
  tourism: number;
  searchDemand: number;
  dataCompleteness: number;
  contentUniqueness: number;
  internalLink: number;
  historicalPerformance: number;
  seasonal: number;
}

// Default weights (sum of positive weights = 1.0). Configurable — pass an override to
// computeIndexValueScore to re-tune without code changes.
export const DEFAULT_WEIGHTS: IndexWeights = {
  population: 0.18,
  administrative: 0.12,
  tourism: 0.1,
  searchDemand: 0.22,
  dataCompleteness: 0.08,
  contentUniqueness: 0.1,
  internalLink: 0.05,
  historicalPerformance: 0.1,
  seasonal: 0.05,
};

// Tier cut-offs on the 0–100 score. Configurable.
export const TIER_THRESHOLDS: Record<Exclude<IndexTier, "D">, number> = { A: 70, B: 45, C: 25 };

const clamp = (n: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));
const POP_CAP_LOG = Math.log10(5_000_000); // population that maps to ~100

/** Population → 0–100 on a log scale (a 5 M metro ≈ 100, a 500-person hamlet ≈ 35). */
export function populationScore(pop: number): number {
  if (!Number.isFinite(pop) || pop <= 0) return 0;
  return clamp(Math.round((Math.log10(pop + 1) / POP_CAP_LOG) * 100));
}

function administrativeScore(input: PlaceValueInput): number {
  const fc = (input.featureCode ?? "").toUpperCase();
  if (fc === "PPLC") return 100; // national capital
  if (fc === "PPLA") return 80; // first-order admin seat
  if (fc === "PPLA2") return 55;
  if (fc === "PPLA3" || fc === "PPLA4") return 40;
  return 0;
}

function tourismScore(input: PlaceValueInput): number {
  const t = input.tourism ?? {};
  const flags = [t.ski, t.beach, t.nationalPark].filter(Boolean).length;
  let s = flags >= 2 ? 100 : flags === 1 ? 80 : 0;
  if (t.airport) s = Math.max(s, 60);
  return s;
}

/** Derive normalized signals from a place, proxying missing performance data. */
export function computeSignals(input: PlaceValueInput): IndexValueSignals {
  const pop = populationScore(input.population);
  const admin = administrativeScore(input);
  const tourism = tourismScore(input);
  // Pre-GSC proxies: demand tracks population (and tourism/admin lift it); links track size.
  const searchDemand = input.searchDemand ?? clamp(Math.max(pop, tourism ? 70 : 0, admin >= 80 ? 65 : 0));
  const internalLinks = input.internalLinks ?? Math.round(pop * 0.5);
  const seasonal = input.seasonalRelevance ?? (tourism ? 70 : 0);
  return {
    populationScore: pop,
    administrativeScore: admin,
    tourismScore: input.curated ? Math.max(tourism, 60) : tourism,
    searchDemandScore: clamp(searchDemand),
    dataCompletenessScore: clamp(input.dataCompleteness ?? 85),
    contentUniquenessScore: clamp(input.contentUniqueness ?? 55),
    internalLinkScore: clamp(internalLinks),
    historicalPerformanceScore: clamp(input.historicalPerformance ?? 40),
    seasonalScore: clamp(seasonal),
    duplicationPenalty: clamp(input.duplicationPenalty ?? 0),
    lowDemandPenalty: clamp(input.lowDemandPenalty ?? 0),
  };
}

/** Weighted 0–100 value score from normalized signals. */
export function scoreFromSignals(s: IndexValueSignals, weights: IndexWeights = DEFAULT_WEIGHTS): number {
  const positive =
    s.populationScore * weights.population +
    s.administrativeScore * weights.administrative +
    s.tourismScore * weights.tourism +
    s.searchDemandScore * weights.searchDemand +
    s.dataCompletenessScore * weights.dataCompleteness +
    s.contentUniquenessScore * weights.contentUniqueness +
    s.internalLinkScore * weights.internalLink +
    s.historicalPerformanceScore * weights.historicalPerformance +
    s.seasonalScore * weights.seasonal;
  return clamp(Math.round(positive - s.duplicationPenalty - s.lowDemandPenalty));
}

export function tierForScore(score: number): IndexTier {
  if (score >= TIER_THRESHOLDS.A) return "A";
  if (score >= TIER_THRESHOLDS.B) return "B";
  if (score >= TIER_THRESHOLDS.C) return "C";
  return "D";
}

export interface IndexDecision {
  score: number;
  tier: IndexTier;
  indexable: boolean;
  includeInSitemap: boolean;
  /** 0–1 weight for how aggressively to internally link to this page. */
  internalLinkPriority: number;
  reasons: string[];
}

const TIER_POLICY: Record<IndexTier, Omit<IndexDecision, "score" | "tier" | "reasons">> = {
  A: { indexable: true, includeInSitemap: true, internalLinkPriority: 1.0 },
  B: { indexable: true, includeInSitemap: true, internalLinkPriority: 0.7 },
  C: { indexable: false, includeInSitemap: false, internalLinkPriority: 0.2 }, // noindex,follow
  D: { indexable: false, includeInSitemap: false, internalLinkPriority: 0.0 }, // don't generate / 404
};

/** Top contributing factors, for the admin dashboard + audit trail. */
function reasonsFor(s: IndexValueSignals, weights: IndexWeights): string[] {
  const contrib: Array<[string, number]> = [
    ["population", s.populationScore * weights.population],
    ["administrative", s.administrativeScore * weights.administrative],
    ["tourism", s.tourismScore * weights.tourism],
    ["searchDemand", s.searchDemandScore * weights.searchDemand],
    ["dataCompleteness", s.dataCompletenessScore * weights.dataCompleteness],
    ["contentUniqueness", s.contentUniquenessScore * weights.contentUniqueness],
    ["historicalPerformance", s.historicalPerformanceScore * weights.historicalPerformance],
    ["seasonal", s.seasonalScore * weights.seasonal],
  ];
  const reasons = contrib
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([k, v]) => `${k}:+${Math.round(v)}`);
  if (s.duplicationPenalty > 0) reasons.push(`duplication:-${Math.round(s.duplicationPenalty)}`);
  if (s.lowDemandPenalty > 0) reasons.push(`lowDemand:-${Math.round(s.lowDemandPenalty)}`);
  return reasons;
}

/** Full decision for a place. Shadowed places are forced to tier D (never indexable). */
export function indexDecision(input: PlaceValueInput, weights: IndexWeights = DEFAULT_WEIGHTS): IndexDecision {
  if (input.isShadowed) {
    return { score: 0, tier: "D", indexable: false, includeInSitemap: false, internalLinkPriority: 0, reasons: ["shadowed"] };
  }
  const signals = computeSignals(input);
  const score = scoreFromSignals(signals, weights);
  const tier = tierForScore(score);
  return { score, tier, ...TIER_POLICY[tier], reasons: reasonsFor(signals, weights) };
}
