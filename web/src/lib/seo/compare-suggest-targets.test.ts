import { describe, it, expect, vi } from "vitest";

// The indexable set is the only external input; pin it so the rule itself is what gets tested.
vi.mock("./compare-pairs", () => ({
  SHOWCASE_PAIRS: ["tokyo-vs-singapore"],
  SHOWCASE_CANONICAL: { "singapore-vs-tokyo": "tokyo-vs-singapore" },
  isIndexableComparePair: async (slug: string) => slug === "lisbon-vs-paris",
}));

import { compareSuggestTargets, indexedCompareSlug } from "./compare-suggest-targets";
import { suggestKey } from "./compare-popular-suggest";
import type { City } from "@/lib/world-cities";

const city = (name: string, countryCode: string) => ({ name, countryCode, lat: 0, lon: 0, pop: 1 }) as unknown as City;

describe("indexedCompareSlug — the slug the target page indexes, or null", () => {
  it("returns the bare, alphabetically sorted slug of an indexable pair, in either order", async () => {
    expect(await indexedCompareSlug(city("Paris", "FR"), "Lisbon")).toBe("lisbon-vs-paris");
    expect(await indexedCompareSlug(city("Lisbon", "PT"), "Paris")).toBe("lisbon-vs-paris");
  });

  it("maps a showcase twin onto its showcase URL", async () => {
    expect(await indexedCompareSlug(city("Singapore", "SG"), "Tokyo")).toBe("tokyo-vs-singapore");
  });

  it("returns null for a pair outside the indexable set and for a self-pair", async () => {
    expect(await indexedCompareSlug(city("Bamako", "ML"), "Paris")).toBeNull();
    expect(await indexedCompareSlug(city("Paris", "FR"), "Paris")).toBeNull();
  });

  it("never returns a country-scoped slug", async () => {
    const slug = await indexedCompareSlug(city("Paris", "FR"), "Lisbon");
    expect(slug).not.toContain("_");
  });
});

describe("compareSuggestTargets", () => {
  it("keeps only candidates with an indexed page, keyed by name|cc", async () => {
    const t = await compareSuggestTargets(city("Paris", "FR"), [["Lisbon", "PT"], ["Bamako", "ML"], ["Lisbon", "PT"]]);
    expect(t).toEqual({ [suggestKey("Lisbon", "PT")]: "lisbon-vs-paris" });
  });
});
