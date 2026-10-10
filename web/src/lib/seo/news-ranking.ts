import "server-only";
import { lastGoodFlags, lastGoodFlagsOrNull } from "@/lib/seo/last-good";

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
export class NewsRankingUnavailableError extends Error {
  constructor() {
    super("news ranking cache did not answer");
    this.name = "NewsRankingUnavailableError";
  }
}

/**
 * Wie `indexableNewsSlugs`, aber es WIRFT, wenn der Cache nicht geantwortet hat, statt eine
 * leere Liste zurueckzugeben.
 *
 * DER UNTERSCHIED IST NICHT AKADEMISCH. Am 10.10.2026 fuehrte news-0.xml 3 von 411 Themen,
 * waehrend /weather-news/storm-germany — eine der fuenf meistgeklickten Seiten der Domain —
 * 200 antwortete, indexierbar war und 31 Tabellenzeilen trug, also MEHR Inhalt als ein Thema,
 * das drinstand. Das Tor hatte nicht die Seiten gemessen, sondern den Cache.
 *
 * Eine Sitemap, die 408 funktionierende Seiten verschweigt, ist schlechter als gar keine
 * Antwort: die Route beantwortet einen leeren Chunk mit 503 („komm wieder"), und das ist fuer
 * einen Crawler die ehrliche Auskunft. Wer stattdessen drei Eintraege ausliefert, sagt „das ist
 * alles" — und das stimmt nicht.
 */
export async function indexableNewsSlugsStrict(slugs: readonly string[]): Promise<string[]> {
  const flags = await lastGoodFlagsOrNull(slugs.map((s) => newsRankingKey(s)));
  if (flags === null) throw new NewsRankingUnavailableError();
  return slugs.filter((_, i) => flags[i]);
}

export async function indexableNewsSlugs(slugs: readonly string[]): Promise<string[]> {
  // EIN Rundgang, nicht einer je Thema. `Promise.all(slugs.map(hasLastGood))` waren 382 einzelne
  // GETs in einem Schwung, jeder unter dem 2-Sekunden-Deckel des Clients — unter Last reisst der
  // Deckel, `cacheGet` antwortet fail-open `null`, und dieses Tor liest `null` als "nicht
  // indexierbar". Die Sonde hat dann sich selbst gemessen und nicht den Bestand. Begruendung
  // ausfuehrlich an `cacheGetMany`.
  const flags = await lastGoodFlags(slugs.map((s) => newsRankingKey(s)));
  return slugs.filter((_, i) => flags[i]);
}
