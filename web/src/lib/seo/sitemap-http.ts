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
export function sitemapResponse(body: string, lastmodIso: string, req: Request): Response {
  const etag = `W/"${createHash("sha1").update(body).digest("base64url")}"`;
  const headers: Record<string, string> = {
    "Content-Type": "application/xml; charset=utf-8",
    "Cache-Control": "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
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
