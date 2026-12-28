import { describe, it, expect, vi, beforeEach } from "vitest";
import type { City } from "@/lib/world-cities";

/** Indexability requires usable content. A failed provider call is not a permanent verdict
 * about a place, but an empty placeholder must not be indexed during that failure either.
 * Usable stale content stays eligible; population gates apply independently. */

vi.mock("@/lib/seo/climate-risk-cached", () => ({
  getClimateRiskCached: vi.fn(),
  getClimateRiskOutcomeCached: vi.fn(),
}));
vi.mock("@/lib/seo/view-path", () => ({
  viewPath: (_v: string, c: { slug?: string }) => (c.slug ? `/climate-risk/${c.slug}` : null),
  withLangPrefix: (p: string, l: string) => (l === "en" ? p : `/${l}${p}`),
}));

const { getClimateRiskOutcomeCached } = await import("@/lib/seo/climate-risk-cached");
const { climateRiskCityMetadata } = await import("@/lib/seo/climate-risk-meta");

const outcome = vi.mocked(getClimateRiskOutcomeCached);
beforeEach(() => {
  outcome.mockReset();
});

/** A city far above every population floor — so ONLY the data half of the gate can move. */
const MOSCOW: City = { name: "Moscow", slug: "moscow", countryCode: "RU", lat: 55.75, lon: 37.62, pop: 12_500_000 };
/** Below the 50k English floor: the population half must keep gating it whatever the data says. */
const HAMLET: City = { name: "Kleinort", slug: "kleinort", countryCode: "DE", lat: 50, lon: 8, pop: 900 };

const RICH = { warming: 1.8, metrics: [1, 2, 3, 4, 5, 6] } as never;

const robotsOf = async (city: City, lang = "en") => (await climateRiskCityMetadata(city, lang)).robots;
const indexable = (r: unknown) => r === undefined;

describe("the DATA half requires substantive content, including during provider outages", () => {
  it("real data → indexable", async () => {
    outcome.mockResolvedValue({ brief: RICH, upstreamOk: true });
    expect(indexable(await robotsOf(MOSCOW))).toBe(true);
  });

  it("answered, but this coordinate has no usable series → noindex (the real thin case)", async () => {
    outcome.mockResolvedValue({ brief: null, upstreamOk: true });
    expect(await robotsOf(MOSCOW)).toEqual({ index: false, follow: true });
  });

  it("a failed fetch without substantive fallback does not index a placeholder", async () => {
    outcome.mockResolvedValue({ brief: null, upstreamOk: false });
    expect(
      indexable(await robotsOf(MOSCOW)),
      "population cannot make an empty provider fallback substantive",
    ).toBe(false);
  });
  it("usable cached content remains indexable during an outage", async () => {
    outcome.mockResolvedValue({ brief: RICH, upstreamOk: false });
    expect(indexable(await robotsOf(MOSCOW))).toBe(true);
  });
});

describe("the POPULATION half is untouched by any of it", () => {
  for (const [label, o] of [
    ["with data", { brief: RICH, upstreamOk: true }],
    ["answered-empty", { brief: null, upstreamOk: true }],
    ["upstream down", { brief: null, upstreamOk: false }],
  ] as const) {
    it(`a hamlet stays out of the index — ${label}`, async () => {
      outcome.mockResolvedValue(o);
      expect(await robotsOf(HAMLET)).toEqual({ index: false, follow: true });
    });
  }

  it("a localized twin still needs the 500k floor, outage or not", async () => {
    outcome.mockResolvedValue({ brief: RICH, upstreamOk: false });
    const small: City = { ...MOSCOW, name: "Mittelstadt", slug: "mittelstadt", pop: 120_000 };
    expect(await robotsOf(small, "de")).toEqual({ index: false, follow: true });
    // …and the same city in English, where the floor is 50k, is indexable.
    expect(indexable(await robotsOf(small, "en"))).toBe(true);
  });
});
