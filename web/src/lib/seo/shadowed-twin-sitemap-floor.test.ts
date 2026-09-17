import { describe, it, expect } from "vitest";
import { shadowedTwinSitemapMinPop } from "./sitemap-source";
import { primaryCityRobots, SHADOWED_TWIN_MIN_POP } from "./robots";
import { PRIMARY_CITY_MIN_POP } from "./place-format";

// Live audit 17.09.2026: 12 of 20 sampled shadowed-cities sitemap entries answered noindex —
// all twins between 10,000 and 20,000 inhabitants. The sitemap floor must be the population from
// which the page itself indexes a twin.
describe("shadowed-twin sitemap floor mirrors the page gate", () => {
  const twin = (pop: number) => ({ pop, shadowed: true, region: "texas", slug: "richmond" });

  it("a twin exactly at the sitemap floor is indexable", () => {
    expect(primaryCityRobots(twin(shadowedTwinSitemapMinPop()), true)).toBeUndefined();
  });

  it("a twin just below the sitemap floor is noindex, so it must not be listed", () => {
    expect(primaryCityRobots(twin(shadowedTwinSitemapMinPop() - 1), true)).toEqual({ index: false, follow: true });
  });

  it("is never below either floor", () => {
    expect(shadowedTwinSitemapMinPop()).toBeGreaterThanOrEqual(SHADOWED_TWIN_MIN_POP);
    expect(shadowedTwinSitemapMinPop()).toBeGreaterThanOrEqual(PRIMARY_CITY_MIN_POP);
  });
});
