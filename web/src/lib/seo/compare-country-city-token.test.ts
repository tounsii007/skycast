import { describe, it, expect, vi } from "vitest";

/**
 * A city that IS its country must still resolve as a compare token.
 *
 * resolveCityServer refuses a lone country slug on purpose: /heat-stress/germany once matched a
 * same-named hamlet and served "Heat stress in Germany, Belarus". But a compare token is a bare
 * city slug by design, so "singapore" and "djibouti" hit that refusal and the whole pair 404'd —
 * while both cities answered 200 on their own pages. Measured on the live sitemap: 265 of 10,171
 * compare URLs, advertised to Google and returning 404.
 *
 * The fix asks for the canonical two-segment form the refusal's own comment points at. This test
 * pins the retry rather than the list of such cities, so it keeps holding as the store changes.
 */
const calls: string[][] = [];
vi.mock("@/lib/seo/resolve-city-server", () => ({
  resolveCityServer: (segs: string[]) => {
    calls.push(segs);
    // Mirror the real refusal: a lone country slug resolves to nothing.
    if (segs.length === 1 && ["singapore", "djibouti", "germany"].includes(segs[0])) return Promise.resolve(null);
    return Promise.resolve({
      name: segs[segs.length - 1], countryCode: "SG", slug: segs[segs.length - 1],
      lat: 1.35 + segs.length, lon: 103.8, pop: 5_000_000, timezone: "Asia/Singapore",
    });
  },
}));

const { parseComparePair } = await import("@/components/seo/CompareDetailView");

describe("compare tokens that are also country slugs", () => {
  it("retries a city-state as <country>/<city> instead of 404-ing the pair", async () => {
    calls.length = 0;
    const pair = await parseComparePair("tokyo-vs-singapore");
    expect(pair).not.toBeNull();
    expect(calls).toContainEqual(["singapore", "singapore"]);
  });

  it("does not spend a second lookup on an ordinary token", async () => {
    calls.length = 0;
    await parseComparePair("tokyo-vs-london");
    expect(calls).toEqual([["tokyo"], ["london"]]);
  });

  it("still honours the explicit country-scoped form", async () => {
    calls.length = 0;
    await parseComparePair("germany_marburg-vs-london");
    expect(calls).toContainEqual(["germany", "marburg"]);
  });

  it("keeps rejecting a city compared with itself", async () => {
    expect(await parseComparePair("singapore-vs-singapore")).toBeNull();
  });
});
