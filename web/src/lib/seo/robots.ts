import type { Metadata } from "next";
import { indexDecision } from "./index-value-score";

/**
 * Population-aware index gate (noindex,follow below the threshold — kept out of the
 * index but still crawled so its links are followed). Used at two thresholds:
 *  - secondary per-city pages (air-quality/pollen/outdoor/faq/history, incl. the
 *    localized /<lang>/ ones) at the default 500 — the deep-tier villages below the
 *    worldwide cities500 floor are the thinnest, most doorway-like surface;
 *  - the primary /weather page at threshold 1 — only the ~849k zero-population
 *    placeholder entries are gated, so EVERY real-population village still indexes,
 *    bounding the unbounded long tail without losing village coverage.
 */
export function seoRobots(pop: number, threshold = 500): Metadata["robots"] {
  return pop >= threshold ? undefined : { index: false, follow: true };
}

/**
 * Value-aware index gate for the SECONDARY per-city routes (air-quality / pollen /
 * outdoor / faq / history / climate). Layers the Index Value Score (index-value-score.ts)
 * ON TOP of the plain population gate so that a SHADOWED place — a non-primary same-name
 * town (DB `is_shadowed`), whose /weather page already canonicalizes to a region-qualified
 * URL — does not ALSO multiply into 6 indexed secondary near-duplicate pages. The value
 * score maps `isShadowed` to tier D ("never indexable"), which we honor here with
 * noindex,follow (still crawlable so its links are followed).
 *
 * IMPORTANT — this only ever TIGHTENS, it never de-indexes a normal city: for a
 * non-shadowed place the score reaches tier D only below ~22 population (already far under
 * every route's 500 threshold), so any non-shadowed city at/above `threshold` returns
 * exactly what `seoRobots` returns (undefined → indexable). We deliberately do NOT flip the
 * primary index decision onto the raw value-score tiers: with only population + shadow
 * signals available at request time (no GSC demand/history yet), the default weights would
 * de-index everything under ~33k population — a large ranking regression. The lifecycle
 * half of the model (retire zero-impression pages after the grace window) needs the GSC
 * store + cron and is wired separately; this gate uses only the hard, safe shadow signal.
 */
export function cityIndexRobots(
  city: { pop: number; shadowed?: boolean; slug?: string },
  threshold = 500,
): Metadata["robots"] {
  const decision = indexDecision({ population: city.pop, isShadowed: city.shadowed, curated: !!city.slug });
  if (decision.tier === "D") return { index: false, follow: true };
  return seoRobots(city.pop, threshold);
}
