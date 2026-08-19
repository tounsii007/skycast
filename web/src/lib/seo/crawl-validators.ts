// Which route families may answer a crawler's conditional GET with 304 Not Modified.
//
// BACKGROUND. Next hashes every rendered page into an ETag (send-payload.ts → generateETag), so
// every HTML response can carry a truthful validator for free. Until v1.20.63 none of them did:
// deploy/nginx.conf ran a `sub_filter` over the HTML to patch `<html lang>` at the edge, and
// ngx_http_sub_filter clears ETag + Last-Modified on anything it rewrites. Conditional GET was
// therefore impossible site-wide — measured 19.08.2026, 52% of 480k Google crawl requests were
// refresh crawls (52.1 GB) that could not be answered with a 304. The app now emits `lang`/`dir`
// itself (see components/shell/RootDocument), the filter is gone, and the validator survives.
//
// THE TRADE. A 304 is only ever sent when the body is byte-identical, so it can never hide a
// change. What it can do is cost index FRESHNESS: on a live-forecast page, an unchanged render
// inside the edge cache's 5-minute window is common, and we would rather Googlebot take a fresh
// copy each time than save the bytes — the page's whole value to a searcher is that it is
// current. So the validator is scoped to the families whose content genuinely does not move,
// where a no-transfer refresh crawl is a pure win: the URL stays fresh in the index and the
// budget goes to pages Google has not seen yet.
//
// ENFORCEMENT lives in deploy/nginx.conf, which is where response headers are shaped: the
// evergreen families get their own proxy location that passes Next's ETag through, and
// `location /` hides ETag + Last-Modified for everything else. This list is the source of truth
// for that regex — src/nginx-validators.test.ts fails if the two drift apart.

/**
 * Route families served with a validator, so a refresh crawl can be answered 304.
 *
 * Each entry is a first path segment, and covers the un-prefixed English route and every
 * /<lang>/ twin of it (/climate/marburg and /de/climate/marburg alike).
 */
export const EVERGREEN_FAMILIES = [
  // CMIP6 climate projections to 2050. The model output is a fixed dataset; a city's curve is
  // the same today as it was last month.
  "climate",
  "climate-risk",
  // Closed ERA5 observations for a past day or year — a finished record, by definition.
  "weather-history",
  "air-quality-history",
  // Per-summit reference pages: elevation, prominence, range, routes. Reference data, not weather.
  // NOTE the neighbouring /mountain-weather is a LIVE per-city forecast and is deliberately NOT
  // here; the nginx alternation is anchored with (/|$) so "mountains" cannot prefix-match it.
  "mountains",
] as const;

export type EvergreenFamily = (typeof EVERGREEN_FAMILIES)[number];

/** Does this path belong to a family that may carry a validator? Mirrors the nginx regex —
 *  optional locale prefix, then the family segment, then a boundary. */
export function isEvergreenPath(pathname: string): boolean {
  const parts = pathname.split("/").filter(Boolean);
  if (parts.length === 0) return false;
  // Drop a leading locale prefix ("de", "en-US") so /de/climate/x reads like /climate/x.
  const head = /^[a-z]{2}(-[A-Za-z]{2})?$/.test(parts[0]) && parts.length > 1 ? parts[1] : parts[0];
  return (EVERGREEN_FAMILIES as readonly string[]).includes(head);
}
