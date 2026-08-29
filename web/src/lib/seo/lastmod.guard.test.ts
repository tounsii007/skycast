import { describe, it, expect } from "vitest";
import { CITY_DAILY_CHUNKS } from "./lastmod";
import { CHUNK, TOP_CITY_LOCALIZED } from "./sitemap-source";

/**
 * CITY_DAILY_CHUNKS is a chunk COUNT, but the thing it means is a population RANK — "the top
 * cities". That translation only holds while CHUNK and TOP_CITY_LOCALIZED stay where they are, and
 * both have moved before: CHUNK was halved 8000 → 4000 for the 50 MB byte ceiling, which silently
 * doubles how many chunks a given rank spans. lastmod.ts cannot import this file's constants (it is
 * a pure module by design — sitemap-source pulls in `server-only` and the place backend), so the
 * arithmetic tying them together lives here instead of in a comment nobody re-derives.
 *
 * If this fails, do not just re-baseline the number: decide which set is the top-city set, then
 * make BOTH the hreflang cluster and the daily <lastmod> use it.
 */
describe("CITY_DAILY_CHUNKS matches the top-city cap it claims to follow", () => {
  it("covers exactly the localizable top cities, rounded up to whole chunks", () => {
    expect(CITY_DAILY_CHUNKS).toBe(Math.ceil(TOP_CITY_LOCALIZED / CHUNK));
  });

  it("never claims daily freshness for fewer cities than we localise", () => {
    // Rounding UP is the safe direction: the last daily chunk may reach past the cap (at CHUNK=4000
    // it runs to rank 12 000), which over-promises for ~2 000 mid-sized cities. Rounding DOWN would
    // strip the daily stamp from cities we advertise in 34 languages — the exact pages the change
    // exists to push up the queue.
    expect(CITY_DAILY_CHUNKS * CHUNK).toBeGreaterThanOrEqual(TOP_CITY_LOCALIZED);
  });

  it("stays a small slice of the city corpus (the tail is the point)", () => {
    // ~33 chunks live (128 642 indexable city URLs as of 2026-08-29). A daily band that grew to
    // cover most of them would restore the corpus-wide claim this change removed.
    expect(CITY_DAILY_CHUNKS).toBeLessThanOrEqual(8);
  });
});
