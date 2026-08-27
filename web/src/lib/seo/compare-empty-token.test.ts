import { describe, it, expect, vi } from "vitest";

/**
 * A compare URL with an EMPTY side must 404, and must never reach the place store.
 *
 * Measured in Search Console on 2026-08-27: 363 pages in "Serverfehler (5xx)", and the freshest
 * samples were all the same shape — /ru/weather-compare/-vs-cyprus_limassol,
 * /el/weather-compare/-vs-indonesia_jakarta and five siblings. Live they answered 500 in ~3.9 s,
 * and the frontend log named the cause: `[resolve-city] place store unavailable after 3 attempts:
 * /resolve → 400`. The store rejects a segment-less resolve with 400, resolveCityDbRetrying reads
 * any store failure as "unavailable", retries twice and finally rethrows — so a bogus URL burned
 * four seconds of Googlebot's time and came back as a server error instead of a 404.
 *
 * The links themselves came from CompareView.tok(), which slugifies the city NAME: 5,996 places in
 * the store are spelled without a single Latin letter, slugify() returns "" for them, and one such
 * compare page emitted 44 of these hrefs. That side is fixed by falling back to the place's own
 * slug; this test pins the server side, which has to hold no matter what links exist.
 */
const calls: string[][] = [];
vi.mock("@/lib/seo/resolve-city-server", () => ({
  resolveCityServer: (segs: string[]) => {
    calls.push(segs);
    const last = segs[segs.length - 1] ?? "?";
    // A distinct coordinate PER SLUG: parseComparePair rejects two tokens that land on the same
    // spot, so a mock that answers one coordinate for everything would make every pair look like
    // a city compared with itself.
    const spread = [...last].reduce((a, c) => a + c.charCodeAt(0), 0) % 90;
    return Promise.resolve({
      name: last, countryCode: "CY", slug: last,
      lat: -45 + spread, lon: 33.0, pop: 200_000, timezone: "Asia/Nicosia",
    });
  },
}));

const { parseComparePair } = await import("@/components/seo/CompareDetailView");

describe("compare pairs with an empty side", () => {
  for (const slug of ["-vs-cyprus_limassol", "-vs-indonesia_jakarta", "london-vs-", "-vs-"]) {
    it(`rejects "${slug}" without asking the place store`, async () => {
      calls.length = 0;
      expect(await parseComparePair(slug)).toBeNull();
      expect(calls, "an empty token must never become a /resolve call").toEqual([]);
    });
  }

  // "_" is not an empty STRING, so it passes the split guard and reaches tokenToCity — where the
  // country/city split filters it down to nothing. The other side may legitimately be looked up;
  // what must never happen is a segment-less call, and the pair must still be null.
  for (const slug of ["_-vs-london", "london-vs-_", "__-vs-london"]) {
    it(`rejects "${slug}" and never sends an empty segment list`, async () => {
      calls.length = 0;
      expect(await parseComparePair(slug)).toBeNull();
      expect(calls.filter((c) => c.length === 0)).toEqual([]);
    });
  }

  it("still resolves a normal country-scoped pair", async () => {
    calls.length = 0;
    const pair = await parseComparePair("cyprus_limassol-vs-cyprus_larnaca");
    expect(pair).not.toBeNull();
    expect(calls).toEqual([["cyprus", "limassol"], ["cyprus", "larnaca"]]);
  });

  it("keeps the numeric store slug of a non-Latin place usable as a token", async () => {
    calls.length = 0;
    // 桂城街道 (CN, 732,909) slugifies to "" — the store slugs it by id, and that token must work.
    const pair = await parseComparePair("china_369490429-vs-jakarta");
    expect(pair).not.toBeNull();
    expect(calls).toContainEqual(["china", "369490429"]);
  });
});
