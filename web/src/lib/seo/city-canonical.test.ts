import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/db/seo", () => ({ resolveCityDb: vi.fn() }));

import { resolveCityDb } from "@/lib/db/seo";
import { canonicalCityPath } from "./city-canonical";

/**
 * The rule under test: a canonical URL must resolve back to the page that names it.
 *
 * The case that forced it, measured live on 31.08.2026 — /weather/india/rajasthan/rajgarh renders
 * Rājgarh and named /weather/india/rajgarh as its canonical, but that URL serves RAIGARH, because
 * "rajgarh" is also an alias of the more populous Raigarh. One town handed its page to another.
 */

const RAJGARH = { name: "Rājgarh", countryCode: "IN", lat: 24.8, lon: 76.7, pop: 34_000, region: "rajasthan", slug: "rajgarh" };
const RAIGARH = { name: "Raigarh", countryCode: "IN", lat: 21.9, lon: 83.4, pop: 150_000, region: "chhattisgarh", slug: "raigarh" };
const TANDA = { name: "Tāndā", countryCode: "IN", lat: 26.5, lon: 82.6, pop: 60_000, region: "uttar-pradesh", slug: "tanda" };

const mocked = vi.mocked(resolveCityDb);
// Block body, NOT `beforeEach(() => mocked.mockReset())`: mockReset returns the mock, an arrow
// with an expression body returns it too, and vitest takes a callable returned from a hook as the
// TEARDOWN. It then calls the mock after the test — which re-runs whatever implementation the test
// installed. With the throwing one below that surfaced as a suite error pointing at the `throw`,
// while the assertion itself had passed.
beforeEach(() => {
  mocked.mockReset();
});

describe("canonicalCityPath — the short form has to lead back here", () => {
  it("keeps the region-qualified URL when the short one serves a DIFFERENT place", async () => {
    mocked.mockResolvedValue(RAIGARH); // /weather/india/rajgarh → Raigarh
    expect(await canonicalCityPath(RAJGARH, ["india", "rajasthan", "rajgarh"])).toBe(
      "/weather/india/rajasthan/rajgarh",
    );
    expect(mocked).toHaveBeenCalledWith(["india", "rajgarh"]);
  });

  it("consolidates onto the short URL when it really is the same row", async () => {
    mocked.mockResolvedValue(TANDA);
    expect(await canonicalCityPath(TANDA, ["india", "uttar-pradesh", "tanda"])).toBe("/weather/india/tanda");
  });

  it("keeps the region-qualified URL when the short one resolves to nothing", async () => {
    mocked.mockResolvedValue(null);
    expect(await canonicalCityPath(RAJGARH, ["india", "rajasthan", "rajgarh"])).toBe(
      "/weather/india/rajasthan/rajgarh",
    );
  });

  it("two same-name places in the SAME region are told apart by coordinates, not by name", async () => {
    const otherTanda = { ...TANDA, lat: 28.0, lon: 79.1 };
    mocked.mockResolvedValue(otherTanda);
    expect(await canonicalCityPath(TANDA, ["india", "uttar-pradesh", "tanda"])).toBe(
      "/weather/india/uttar-pradesh/tanda",
    );
  });
});

describe("canonicalCityPath — when it must stay out of the way", () => {
  it("a two-level request is answered by cityPath alone, with no extra lookup", async () => {
    expect(await canonicalCityPath(RAIGARH, ["india", "raigarh"])).toBe("/weather/india/raigarh");
    expect(mocked).not.toHaveBeenCalled();
  });

  it("a bare one-segment request likewise", async () => {
    expect(await canonicalCityPath(RAIGARH, ["raigarh"])).toBe("/weather/india/raigarh");
    expect(mocked).not.toHaveBeenCalled();
  });

  it("an ordinary alias hit whose region does NOT match the URL keeps the short form", async () => {
    // /weather/india/kerala/rajgarh would resolve loosely to Rājgarh (Rajasthan) — a region the
    // URL did not ask for, so this is an alias, not a twin.
    expect(await canonicalCityPath(RAJGARH, ["india", "kerala", "rajgarh"])).toBe("/weather/india/rajgarh");
    expect(mocked).not.toHaveBeenCalled();
  });

  it("a place already flagged shadowed needs no second opinion", async () => {
    expect(await canonicalCityPath({ ...RAJGARH, shadowed: true }, ["india", "rajasthan", "rajgarh"])).toBe(
      "/weather/india/rajasthan/rajgarh",
    );
    expect(mocked).not.toHaveBeenCalled();
  });

  // resolveCityDb is STRICT — it throws PlaceStoreUnavailableError rather than returning null, so
  // that a per-city page can 5xx instead of 404ing a place that exists. Here the metadata already
  // resolved once, so a throw is a transient blip: degrade to the old answer, never 500 a page
  // over a canonical tag. (mockImplementation, not mockRejectedValue — the latter builds the
  // rejected promise at call time and vitest reports it as unhandled before the assertion runs.)
  it("says what it always said when the place store is unavailable", async () => {
    mocked.mockImplementation(async () => {
      throw new Error("store down");
    });
    expect(await canonicalCityPath(RAJGARH, ["india", "rajasthan", "rajgarh"])).toBe("/weather/india/rajgarh");
  });
});
