import { describe, it, expect, vi, beforeEach } from "vitest";
import type { City } from "@/lib/world-cities";

/**
 * ── A failed fetch is not thin content ────────────────────────────────────────────────────────
 *
 * /climate-risk gates indexability on two things: the place's population, and whether a climate
 * projection could be computed for it. The second half asked `hasRiskData(brief)`, and `brief`
 * was null both when the models answered with nothing usable for that coordinate — a permanent
 * property, and a fair reason not to index — and when the climate API simply did not answer.
 *
 * The consequence was not a wrong tag for one request. ISR froze it: the render that happened to
 * hit the blip became the cached page, `noindex, follow` and all, for the whole revalidate window.
 * Measured on 31.08.2026, Ahrefs found fifteen million-cities in that state — Moscow, Nairobi,
 * Quito, Jinan, Qingdao, Ningbo, Taiyuan, Wenzhou, Luanda, Faisalabad, Lomé, Ürümqi, Quezon City,
 * Zhuhai, Shiyan. On 01.09.2026 all fifteen were indexable again, and no commit in between had
 * touched the gate. The page was never thin; the fetch was.
 *
 * These cases pin the three-way distinction, because the two null-shaped ones look identical from
 * the outside and only the tests say which is which.
 */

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

describe("the DATA half of the gate fires only when the upstream answered", () => {
  it("real data → indexable", async () => {
    outcome.mockResolvedValue({ brief: RICH, upstreamOk: true });
    expect(indexable(await robotsOf(MOSCOW))).toBe(true);
  });

  it("answered, but this coordinate has no usable series → noindex (the real thin case)", async () => {
    outcome.mockResolvedValue({ brief: null, upstreamOk: true });
    expect(await robotsOf(MOSCOW)).toEqual({ index: false, follow: true });
  });

  it("the fetch FAILED → still indexable, because we learned nothing about this place", async () => {
    outcome.mockResolvedValue({ brief: null, upstreamOk: false });
    expect(
      indexable(await robotsOf(MOSCOW)),
      "an outage must not be able to noindex a million-city — this is the frozen-noindex defect",
    ).toBe(true);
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
    outcome.mockResolvedValue({ brief: null, upstreamOk: false });
    const small: City = { ...MOSCOW, name: "Mittelstadt", slug: "mittelstadt", pop: 120_000 };
    expect(await robotsOf(small, "de")).toEqual({ index: false, follow: true });
    // …and the same city in English, where the floor is 50k, is indexable.
    expect(indexable(await robotsOf(small, "en"))).toBe(true);
  });
});
