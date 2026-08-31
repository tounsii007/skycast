import { describe, it, expect, vi, beforeEach } from "vitest";

// Keep every other places-API export real; override only the region resolver, which is the one
// branch under test. (db/seo imports many placesApi functions; importOriginal avoids stubbing all.)
vi.mock("@/lib/api/places", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/places")>();
  return { ...actual, resolveRegion: vi.fn() };
});

import { resolveRegion as apiResolveRegion } from "@/lib/api/places";
import { resolveRegion } from "./seo";

const api = vi.mocked(apiResolveRegion);

// The place store indexes ~30 countries under a different English name than Intl gives us, and
// /region compares the SLUG rather than the country code. So it answers `turkey/tokat-province`
// and refuses `turkiye/tokat-province` — while every URL the site emits carries the Intl form,
// because the sitemap route runs each path through canonicalCountryPath().
//
// Measured on 2026-08-31: of 2.039 region-hub URLs, 124 carry a rewritten country. Of the 121 that
// canonicalised somewhere else, the 57 still broken after the resolver-precedence fix were 57/57
// rewritten countries, and the 64 that fix repaired were 0/64. For each of those regions the hub
// had NO reachable URL: `/weather/turkiye/tokat-province` fell through to a loose city match and
// canonicalised onto `/weather/turkiye/tokat` — the CITY Tokat, not the province.
const STORE_HIT = {
  countryCode: "TR",
  countrySlug: "turkey", // the store answers with ITS form
  regionSlug: "tokat-province",
  regionName: "Tokat Province",
};

describe("resolveRegion — both country forms", () => {
  beforeEach(() => api.mockReset());

  it("asks the store with the canonical slug first and takes that answer", async () => {
    api.mockResolvedValueOnce({ ...STORE_HIT, countrySlug: "somewhere" });
    const hit = await resolveRegion(["somewhere", "tokat-province"]);
    expect(api).toHaveBeenCalledTimes(1);
    expect(api).toHaveBeenCalledWith(["somewhere", "tokat-province"]);
    expect(hit?.regionSlug).toBe("tokat-province");
  });

  it("retries with the STORE slug when the canonical one misses", async () => {
    api.mockResolvedValueOnce(null).mockResolvedValueOnce(STORE_HIT);
    const hit = await resolveRegion(["turkiye", "tokat-province"]);
    expect(api).toHaveBeenNthCalledWith(1, ["turkiye", "tokat-province"]);
    expect(api).toHaveBeenNthCalledWith(2, ["turkey", "tokat-province"]);
    expect(hit?.regionName).toBe("Tokat Province");
  });

  it("re-canonicalises the answer, or the hub's canonical would move off its own URL", async () => {
    // The store replies `countrySlug: "turkey"` and the page builds `/weather/<countrySlug>/<region>`
    // from it. Returning the store form would point the canonical at a URL the sitemap does not
    // advertise — the same defect one layer down.
    api.mockResolvedValueOnce(null).mockResolvedValueOnce(STORE_HIT);
    expect((await resolveRegion(["turkiye", "tokat-province"]))?.countrySlug).toBe("turkiye");
  });

  it("does NOT retry for the ~218 countries whose two forms agree", async () => {
    api.mockResolvedValueOnce(null);
    expect(await resolveRegion(["malaysia", "selangor"])).toBeNull();
    expect(api, "one call: storeCountrySlug has nothing to offer here").toHaveBeenCalledTimes(1);
  });

  it("rejects anything that is not exactly two segments before calling the store at all", async () => {
    expect(await resolveRegion(["turkiye"])).toBeNull();
    expect(await resolveRegion(["turkiye", "hesse", "tokat"])).toBeNull();
    expect(api).not.toHaveBeenCalled();
  });
});
