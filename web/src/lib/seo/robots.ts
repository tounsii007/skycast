import type { Metadata } from "next";

/**
 * Quality gate for the secondary per-city page types (air-quality / pollen /
 * outdoor / faq / history). For the tiniest places — the deep-tier villages below
 * the worldwide cities500 floor (pop < 500) — these secondary pages are the
 * thinnest, most doorway-like surface, so they are noindex,follow: kept out of the
 * index but still crawled for their links. The primary /weather page stays
 * indexable for EVERY place, so village weather coverage is unaffected.
 */
export function seoRobots(pop: number, threshold = 500): Metadata["robots"] {
  return pop >= threshold ? undefined : { index: false, follow: true };
}
