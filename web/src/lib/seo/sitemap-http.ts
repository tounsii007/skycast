import "server-only";
import { createHash } from "node:crypto";

/**
 * Conditional-GET support for the sitemap tree.
 *
 * Measured live on 19.08.2026: not one sitemap response carried `ETag` or `Last-Modified`, so
 * Googlebot had no way to ask "has this changed?" — every re-read of all 328 files downloaded the
 * full body. Over the property's first ten days Google pulled 52.1 GB across 480k requests, 52% of
 * them refresh crawls, against a host whose crawl rate it had already cut from 103k to 28k
 * requests/day. A validator turns the unchanged majority of those into a few hundred bytes.
 *
 * The sitemap tree is the RIGHT place for this and the live HTML pages are not: a chunk changes
 * only when its underlying URL set or lastmod changes, while a forecast page genuinely differs
 * from one crawl to the next — a 304 there would trade index freshness (the product) for crawl
 * budget. See also deploy/nginx.conf: `location ^~ /sitemap` runs no sub_filter, so these headers
 * survive to nginx's not-modified filter and a cached 304 never reaches the app at all.
 *
 * The ETag is WEAK on purpose. nginx gzips these responses, and a strong ETag would be weakened
 * by nginx anyway (it rewrites `"x"` to `W/"x"` when it transforms the body); emitting `W/` from
 * the start keeps the value the client stored and the value we compare byte-identical.
 */
/** Default edge lifetime for a chunk: a day, because a structural chunk's membership changes on
 *  deploy and its lastmod is an editorial epoch. */
const EDGE_TTL_S = 86400;

/**
 * How long the EDGE may serve a chunk before re-asking the app.
 *
 * This header, not the route's `revalidate`, is what actually decides a chunk's staleness. The
 * route reads `req.headers` for the conditional-GET check above, which makes the handler
 * request-time in the legacy caching model — Route Handlers are not cached by default in the first
 * place (see node_modules/next/dist/docs/01-app/01-getting-started/15-route-handlers.md). Measured
 * twice on 2026-08-28: nginx served `region-hubs-0.xml` as an empty `<urlset>` and `news-0.xml`
 * with 401 URLs, while a request made INSIDE the frontend container answered the same two paths
 * with 2.039 URLs and 381 — the app renders fresh, and the day-long freeze people attribute to ISR
 * is `proxy_cache` in deploy/nginx.conf. A query string does not get around it either: the cache
 * key there is `$uri` alone.
 *
 * Two categories shorten the window, and both for the same reason: their membership is a live gate
 * rather than a deploy-time list, so a day-long cache in front of it reintroduces exactly the
 * "Submitted URL marked noindex" class the gates were built to end.
 *
 *   • `news` — `indexableNewsSlugs` advertises a topic exactly while it has a usable ranking,
 *     recomputed hourly. On 2026-08-28 the served chunk listed 401 URLs against a fresh render's
 *     381, and the 20 it had outlived were dust and harmattan topics whose events had passed.
 *   • `compare` — `sitemapComparePairs` now drops a pair when either city has no live brief, the
 *     same question CompareDetailView asks per page. Measured the same day, BEFORE that gate
 *     existed: 55 of 120 sampled compare URLs served `noindex`, ~46% of 10.283 URLs. Three chunks
 *     re-rendering hourly is cheap here — the pair corpus is memoised for the process and the
 *     availability probe carries its own 30-minute revalidate, so an hour's worth of crawling
 *     shares one upstream sweep.
 *
 * Everything else keeps the day. A structural chunk changes when we deploy, and shortening its
 * window would multiply full re-renders across the ~180 chunks and ~700k URLs behind it for no
 * freshness at all — the 2026-08-27 pool exhaustion (a 4.000-row bulk query starved of a JDBC
 * connection until it 500'd, ten chunks then serving an empty `<urlset>` with a 200) is what that
 * costs when it goes wrong.
 */
const LIVE_GATED = new Set(["news", "compare"]);
export const edgeTtlForCategory = (category: string): number => (LIVE_GATED.has(category) ? 3600 : EDGE_TTL_S);

/**
 * @param sMaxAgeS how long the EDGE may serve this body without re-asking. Shorten it for a chunk
 *   whose MEMBERSHIP is recomputed faster than a day — see the news case in the route. The ISR
 *   window alone cannot express that: it is route-segment config and therefore one value for all
 *   314 chunks, and nginx would in any case not ask the app again until this header lets it.
 *   `stale-while-revalidate` follows it rather than staying at a week, or the edge would keep
 *   serving the very list this parameter exists to retire.
 */
export function sitemapResponse(body: string, lastmodIso: string, req: Request, sMaxAgeS = EDGE_TTL_S): Response {
  const etag = `W/"${createHash("sha1").update(body).digest("base64url")}"`;
  const headers: Record<string, string> = {
    "Content-Type": "application/xml; charset=utf-8",
    "Cache-Control": `public, max-age=0, s-maxage=${sMaxAgeS}, stale-while-revalidate=${sMaxAgeS * 7}`,
    ETag: etag,
    "Last-Modified": new Date(lastmodIso).toUTCString(),
  };

  // If-None-Match may carry a list, and a client is allowed to echo the value with or without the
  // weak prefix. Compare on the opaque part so a well-behaved crawler is never made to re-download
  // a body it already has because of a `W/` mismatch.
  const opaque = (v: string) => v.trim().replace(/^W\//, "");
  const inm = req.headers.get("if-none-match");
  if (inm && inm.split(",").some((v) => opaque(v) === opaque(etag))) {
    // 304 carries the validators and the caching policy, and nothing else — a body here would
    // defeat the entire point.
    return new Response(null, { status: 304, headers });
  }
  return new Response(body, { headers });
}
