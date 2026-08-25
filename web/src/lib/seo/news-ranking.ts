import "server-only";
import { hasLastGood } from "@/lib/seo/last-good";

/**
 * The contract between a news topic's PAGE and its SITEMAP entry, in one place because they used
 * to disagree.
 *
 * Measured 25.08.2026: `sitemaps/news-0.xml` advertised 384 URLs and 376 of them served
 * `noindex` — the sitemap list was a static array of every topic that exists, while the page
 * decided indexability at render time from whether its live ranking had data. In Search Console
 * that is the "Submitted URL marked noindex" error class, 376 times over, and it costs the whole
 * property's sitemap credibility, not just this category.
 *
 * The rule now: a topic is advertised only once it has actually produced a usable ranking, which
 * is exactly the condition the page uses to allow indexing. `hasLastGood` reads that from the
 * shared cache, so the sitemap costs one cache lookup per topic and never re-runs a fetch.
 */

/** Rows below this and the page has nothing to rank — it renders the thin "Explore" fallback. */
export const NEWS_MIN_ROWS = 5;

/** Cache key for one topic's ranking. */
export const newsRankingKey = (slug: string) => `news-rank:${slug}`;

/** How long a freshly built ranking counts as current. Matches the route's ISR window. */
export const NEWS_RANK_TTL_S = 3600;

/**
 * Filter a topic list down to the ones whose page is currently indexable.
 *
 * ON A COLD CACHE THIS RETURNS NOTHING, and that is the intended trade: an empty news category is
 * a sitemap that promises nothing, whereas the previous behaviour was a sitemap that promised 384
 * pages and delivered 8. The warmer sidecar walks these URLs, so the list refills within one warm
 * cycle of a deploy.
 */
export async function indexableNewsSlugs(slugs: readonly string[]): Promise<string[]> {
  const flags = await Promise.all(slugs.map((s) => hasLastGood(newsRankingKey(s))));
  return slugs.filter((_, i) => flags[i]);
}
