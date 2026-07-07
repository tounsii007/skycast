import { describe, it, expect } from "vitest";
import { computeMovers, languageOf } from "./movers";

describe("computeMovers", () => {
  const cur = [
    { page: "/a", position: 3, impressions: 500 }, // improved 8→3 (+5)
    { page: "/b", position: 12, impressions: 300 }, // fell 4→12 (-8)
    { page: "/c", position: 5, impressions: 10 }, // below impression floor → ignored
    { page: "/d", position: 2, impressions: 900 }, // no prev → ignored
    { page: "/e", position: 6, impressions: 400 }, // moved 6.4→6 (0.4) below minDelta → ignored
  ];
  const prev = [
    { page: "/a", position: 8, impressions: 480 },
    { page: "/b", position: 4, impressions: 320 },
    { page: "/c", position: 9, impressions: 8 },
    { page: "/e", position: 6.4, impressions: 380 },
  ];

  it("splits gains and losses by position improvement, filtering noise", () => {
    const { gains, losses } = computeMovers(cur, prev, { minImpressions: 50, minDelta: 1, limit: 10 });
    expect(gains.map((m) => m.page)).toEqual(["/a"]);
    expect(gains[0].delta).toBe(5);
    expect(losses.map((m) => m.page)).toEqual(["/b"]);
    expect(losses[0].delta).toBe(-8);
  });

  it("sorts each list by magnitude and honors the limit", () => {
    const c = [
      { page: "/x", position: 1, impressions: 100 },
      { page: "/y", position: 2, impressions: 100 },
      { page: "/z", position: 3, impressions: 100 },
    ];
    const p = [
      { page: "/x", position: 4, impressions: 100 }, // +3
      { page: "/y", position: 12, impressions: 100 }, // +10
      { page: "/z", position: 5, impressions: 100 }, // +2
    ];
    const { gains } = computeMovers(c, p, { limit: 2 });
    expect(gains.map((m) => m.page)).toEqual(["/y", "/x"]); // biggest first, capped at 2
  });
});

describe("languageOf", () => {
  // WetterGetter uses locale-prefixed URLs for every page, incl. the hyphenated en-us.
  const langs = new Set(["de", "en", "en-us", "fr", "tr"]);
  it("reads the /<lang>/ prefix", () => {
    expect(languageOf("https://wettergetter.de/de/wetter/deutschland/berlin", langs)).toBe("de");
    expect(languageOf("https://wettergetter.de/en-us/weather/germany/berlin", langs)).toBe("en-us");
    expect(languageOf("https://wettergetter.de/tr/hava-durumu/almanya/berlin", langs)).toBe("tr");
  });
  it("treats an unknown first segment as en", () => {
    expect(languageOf("https://wettergetter.de/sitemap.xml", langs)).toBe("en");
    expect(languageOf("/fr/meteo/france/paris", langs)).toBe("fr");
  });
});
