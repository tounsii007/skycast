// Where a suggested comparison on /weather-compare/<a>-vs-<b> may link — or whether it may link at all.
//
// THE LEAK (measured 16.09.2026). CompareView built every suggestion pill as a COUNTRY-SCOPED pair,
// `/weather-compare/<cc_city>-vs-<cc_partner>`. compareDetailMetadata indexes exactly ONE form of a
// pair — the bare, alphabetically sorted slug (or its showcase canonical) — and answers every other
// form `noindex, follow`. So every one of the up to twelve pills on every comparison page, in all 34
// languages, pointed at a noindex URL, and each of those pages carried twelve more. Of 180 URLs GSC
// listed under "Excluded by noindex" on 16.09.2026, 26 were such pairs
// (/ko/weather-compare/mali_bamako-vs-france_paris), all last crawled 14.–15.09.
//
// The fix resolves each candidate on the SERVER, with the same decision the target page makes for
// itself, and hands the client only the canonical slug. A pill whose pair is not indexable does not
// render — a link Google may follow but must not index is crawl budget spent on nothing.
import type { City } from "@/lib/world-cities";
import { citySlug } from "./place-format";
import { comparePairSlug, slugify } from "@/lib/slug";
import { SHOWCASE_CANONICAL, SHOWCASE_PAIRS, isIndexableComparePair } from "./compare-pairs";
import { suggestKey, type SuggestCity } from "./compare-popular-suggest";

/**
 * The indexed slug for the comparison of `a` with the candidate — the URL compareDetailMetadata
 * treats as self-canonical — or null when no form of that pair is indexable.
 */
export async function indexedCompareSlug(a: City, name: string): Promise<string | null> {
  const left = citySlug(a);
  const right = slugify(name);
  if (!left || !right || left === right) return null;
  const bare = comparePairSlug(left, right);
  if (SHOWCASE_CANONICAL[bare]) return SHOWCASE_CANONICAL[bare];
  if (SHOWCASE_PAIRS.includes(bare)) return bare;
  return (await isIndexableComparePair(bare)) ? bare : null;
}

/** suggestKey(name, cc) → indexed slug, for every candidate that has one. Candidates without an
 *  indexable pair are left out, which is how CompareView knows not to render them. */
export async function compareSuggestTargets(a: City, candidates: readonly SuggestCity[]): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (const [name, cc] of candidates) {
    const key = suggestKey(name, cc);
    if (key in out) continue;
    const slug = await indexedCompareSlug(a, name);
    if (slug) out[key] = slug;
  }
  return out;
}
