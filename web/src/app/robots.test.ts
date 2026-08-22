import { describe, it, expect } from "vitest";
import robots from "./robots";
import { metadata as searchMetadata } from "./(en)/search/page";

// robots.txt and a noindex meta tag are ALTERNATIVES, not partners. A blocked URL is never
// fetched, so its noindex is never read — and a blocked-but-linked URL is precisely the state
// Google indexes URL-only, with no snippet and no way to remove it.
//
// Measured live on 22.08.2026: robots.txt carried "Disallow: /search" while /search served
// <meta name="robots" content="noindex, follow">. The block made the noindex unreachable. The
// localized twins (/de/search, /fr/search) were never covered by that prefix at all, so they were
// crawlable, noindex, and canonicalised at a URL the crawler was forbidden to fetch.
describe("robots.txt", () => {
  const wildcard = () => {
    const rules = robots().rules;
    const list = Array.isArray(rules) ? rules : [rules];
    const rule = list.find((r) => r.userAgent === "*");
    expect(rule, "no wildcard rule").toBeTruthy();
    const d = rule!.disallow;
    return Array.isArray(d) ? d : d ? [d] : [];
  };

  it("still blocks the API", () => {
    expect(wildcard()).toContain("/api/");
  });

  it("does not block a path the app itself marks noindex", () => {
    // If /search stops being noindex this test should be revisited, not silently passed.
    expect(searchMetadata.robots).toMatchObject({ index: false });
    const blocked = wildcard().filter((p) => p === "/search" || p === "/search/" || p === "/search*");
    expect(blocked, "blocking a noindex page keeps it in the index instead of removing it").toEqual([]);
  });

  it("still keeps the query permutations out", () => {
    // One crawlable URL per search term is what the block was actually for.
    const d = wildcard();
    expect(d).toContain("/search?");
    expect(d, "the localized twins need their own pattern — /search never matched /de/search")
      .toContain("/*/search?");
  });
});
