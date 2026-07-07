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
  const langs = new Set(["de", "fr", "es", "ja"]);
  it("reads the /<lang>/ prefix, defaulting unprefixed to en", () => {
    expect(languageOf("https://weathervio.com/de/weather/germany/berlin", langs)).toBe("de");
    expect(languageOf("https://weathervio.com/weather/germany/berlin", langs)).toBe("en");
    expect(languageOf("https://weathervio.com/fr/map", langs)).toBe("fr");
  });
  it("treats an unknown first segment as en (not a language prefix)", () => {
    expect(languageOf("https://weathervio.com/weather/france/paris", langs)).toBe("en");
    expect(languageOf("/climate/tokyo", langs)).toBe("en");
    expect(languageOf("/ja/climate/tokyo", langs)).toBe("ja");
  });
});
