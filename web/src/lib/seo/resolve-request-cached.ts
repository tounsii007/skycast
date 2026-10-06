import { cache } from "react";
import { resolveCityDb, resolveCityLoose, resolveRegion } from "@/lib/db/seo";
import { resolveCityServer } from "@/lib/seo/resolve-city-server";

/**
 * Per-REQUEST memos for the place resolvers the /weather route needs TWICE.
 *
 * Next calls generateMetadata and the page component for the same URL within one request, and this
 * route resolves the place in both halves — the metadata needs the canonical path, the title and
 * the robots decision, the body needs the City itself. Until 06.10.2026 each half resolved on its
 * own, so every render made two HTTP calls into the Java place store, each with its own retry
 * budget and each able to trip the breaker. On the long tail — which is what Googlebot actually
 * crawls, and where nothing is warm — that resolve IS the page's dominant cost (measured
 * 02.10.2026: /bg/weather/ethiopia/sodo cold 2,18 s), and across 830.000 crawl requests it is
 * double the load on the one service that spent 2¾ hours wedged on 06.10.2026.
 *
 * React's cache() is the right scope, and deliberately NOT the memo ladder in lib/db/seo: this has
 * to collapse the two halves of ONE request and nothing beyond it. A process-wide TTL down there
 * would additionally freeze a renamed or newly added place for its length, and the retry/breaker
 * suite around resolveCityDb pins how many upstream calls one resolve may make — neither is a
 * trade this buys anything with.
 *
 * KEYED ON THE JOINED SEGMENTS, never on the array: cache() compares its arguments by identity,
 * and both halves build their segment array fresh out of the route params. Two arrays are two
 * misses and nothing is saved — which is why the key is a string and the split happens in here.
 * A newline cannot occur in a URL segment, so it cannot collide with a slug's own characters.
 */
const SEP = "\n";
const toKey = (segments: string[]): string => segments.join(SEP);
const fromKey = (key: string): string[] => key.split(SEP);

const looseByKey = cache((key: string) => resolveCityLoose(fromKey(key)));
/** resolveCityLoose, once per request per segment list. */
export const resolveCityLooseOnce = (segments: string[]) => looseByKey(toKey(segments));

const regionByKey = cache((key: string) => resolveRegion(fromKey(key)));
/** resolveRegion, once per request per segment list. */
export const resolveRegionOnce = (segments: string[]) => regionByKey(toKey(segments));

const serverByKey = cache((key: string) => resolveCityServer(fromKey(key)));
/** resolveCityServer (geocode fallback), once per request per segment list. */
export const resolveCityServerOnce = (segments: string[]) => serverByKey(toKey(segments));

const dbSafeByKey = cache(async (key: string) => {
  // Swallowing the store outage here is the route's own long-standing behaviour, not a new
  // decision: the geocode fallback underneath is what keeps the page reachable with the place
  // store down, so this resolve must return null rather than 5xx. resolveCityDb still RETHROWS
  // for every caller that wants the 5xx.
  try {
    return await resolveCityDb(fromKey(key));
  } catch {
    return null;
  }
});
/** The exact place-store resolve for sitemap-listed long-tail cities, outage-tolerant, once per
 *  request per segment list. */
export const resolveCityDbSafeOnce = (segments: string[]) => dbSafeByKey(toKey(segments));
