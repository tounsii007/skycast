import type { Metadata } from "next";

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
