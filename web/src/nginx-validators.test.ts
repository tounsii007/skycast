import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { EVERGREEN_FAMILIES, isEvergreenPath } from "./lib/seo/crawl-validators";

// ── Guard for the conditional-GET setup in deploy/nginx.conf ────────────────────────────────
//
// Two things here are easy to break silently and expensive to notice:
//
//  1. THE DUPLICATE LOCATION BLOCK. nginx has no config inheritance for a proxy_pass location,
//     and proxy_hide_header takes no variables — so "keep the validator for these URIs, drop it
//     for the rest" can only be expressed as two near-identical location blocks. Anyone tuning
//     the cache or the rate limits will edit `location /` and not the evergreen twin, and the
//     evergreen families would quietly run on stale settings. This pins them together: the two
//     blocks must agree on every directive except the documented delta.
//
//  2. THE BODY FILTER. A `sub_filter` anywhere on the HTML path clears ETag and Last-Modified on
//     every response it touches (ngx_http_sub_filter calls ngx_http_clear_etag /
//     ngx_http_clear_last_modified). That is what made conditional GET impossible before
//     v1.20.63, and re-adding one would undo all of this without any test failing. So: no
//     sub_filter on the frontend HTML locations, ever.

const CONF = readFileSync(resolve(process.cwd(), "../deploy/nginx.conf"), "utf8").replace(/\r\n?/g, "\n");

const EVERGREEN_SELECTOR =
  'location ~ "^/(?:[a-z]{2}(?:-[A-Za-z]{2})?/)?(?:climate-risk|climate|weather-history|air-quality-history|mountains)(?:/|$)" {';
const CATCHALL_SELECTOR = "location / {";
// `location / {` appears in several vhosts; the Weathervio one is the block that opens with the
// AI-scraper block. Anchor on that so this can never latch onto the WetterGetter vhost.
const CATCHALL_MARKER = "# Hard-block AI-training";

/**
 * The body of a `location <selector> { … }` block.
 *
 * Brace counting starts AFTER the opening line: the evergreen selector is a regex containing
 * `{2}` quantifiers, and counting those would "close" the block on its own first line.
 */
function locationBody(openingLine: string, marker?: string): string {
  const start = marker
    ? CONF.lastIndexOf(openingLine, CONF.indexOf(marker))
    : CONF.indexOf(openingLine);
  expect(start, `location not found in nginx.conf: ${openingLine}`).toBeGreaterThan(-1);
  const bodyStart = start + openingLine.length;
  let depth = 1; // the opening line's own `{`
  for (let i = bodyStart; i < CONF.length; i++) {
    if (CONF[i] === "{") depth++;
    else if (CONF[i] === "}" && --depth === 0) return CONF.slice(bodyStart, i);
  }
  throw new Error(`unbalanced braces after ${openingLine}`);
}

/** Directives only: whole-line comments dropped, trailing `# …` notes stripped, so the two
 *  blocks are compared on CONFIGURATION and one of them is free to carry more annotation. */
function directives(body: string): string[] {
  return body
    .split("\n")
    .map((l) => l.replace(/\s+#.*$/, "").trim())
    .filter((l) => l.length > 0 && !l.startsWith("#"));
}

/** The whole file with comment lines removed — so an assertion about what nginx DOES is not
 *  satisfied or broken by prose. The history notes deliberately still name the removed pieces. */
const CONF_DIRECTIVES = CONF.split("\n")
  .filter((l) => !l.trim().startsWith("#"))
  .join("\n");

describe("nginx conditional-GET wiring", () => {
  const evergreen = directives(locationBody(EVERGREEN_SELECTOR));
  const catchall = directives(locationBody(CATCHALL_SELECTOR, CATCHALL_MARKER));

  it("finds both frontend HTML locations", () => {
    expect(evergreen.length).toBeGreaterThan(20);
    expect(catchall.length).toBeGreaterThan(20);
  });

  it("the evergreen location is `location /` minus exactly the two proxy_hide_header lines", () => {
    const DELTA = ["proxy_hide_header ETag;", "proxy_hide_header Last-Modified;"];
    expect(catchall.filter((l) => DELTA.includes(l)), "location / must hide both validators")
      .toEqual(DELTA);
    expect(
      catchall.filter((l) => !DELTA.includes(l)),
      "the two frontend HTML locations have drifted — a directive was changed in one and not the other",
    ).toEqual(evergreen);
  });

  it("the evergreen location passes Next's ETag through", () => {
    expect(evergreen).not.toContain("proxy_hide_header ETag;");
    expect(evergreen).not.toContain("proxy_hide_header Last-Modified;");
  });

  it("no sub_filter runs on the HTML path — it would clear both validators again", () => {
    expect(CONF_DIRECTIVES, "a sub_filter clears ETag + Last-Modified on every response it rewrites")
      .not.toMatch(/\bsub_filter/);
    // The map that fed it is gone too; the app emits <html lang> itself now.
    expect(CONF_DIRECTIVES).not.toMatch(/\$wv_html_lang/);
  });

  it("the nginx family alternation lists exactly EVERGREEN_FAMILIES", () => {
    const alternation = /\(\?:(climate[^)]*)\)\(\?:\/\|\$\)/.exec(EVERGREEN_SELECTOR);
    expect(alternation, "the evergreen alternation is missing").not.toBeNull();
    expect([...alternation![1].split("|")].sort()).toEqual([...EVERGREEN_FAMILIES].sort());
    // The regex is present in the file exactly as asserted above, not just in this test.
    expect(CONF).toContain(EVERGREEN_SELECTOR);
  });

  it("the live-forecast families are NOT evergreen", () => {
    // /mountain-weather is the trap: it shares a prefix with /mountains but is a live per-city
    // forecast. The others are the highest-traffic live surfaces.
    for (const live of ["/mountain-weather/germany/marburg", "/weather/germany/marburg", "/hourly-weather", "/de/rain-nowcast/germany/marburg"]) {
      expect(isEvergreenPath(live), live).toBe(false);
    }
  });

  it("each evergreen family matches under both the bare and the localized URL", () => {
    for (const fam of EVERGREEN_FAMILIES) {
      expect(isEvergreenPath(`/${fam}/marburg`), `/${fam}`).toBe(true);
      expect(isEvergreenPath(`/de/${fam}/marburg`), `/de/${fam}`).toBe(true);
    }
  });
});
