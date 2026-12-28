import { describe, it, expect } from "vitest";
import { validateSerp, crossTypeTitleCollisions, SERP_LIMITS, type SerpIssue } from "./serp-templates";
import { PAGE_TYPES, exampleTitle } from "./intent-ownership";

const codes = (i: SerpIssue[]) => i.map((x) => x.code);

describe("validateSerp — clean copy passes", () => {
  it("a well-formed city title + description has no issues", () => {
    const issues = validateSerp({
      pageType: "city-weather",
      title: "Berlin Weather — Today, Hourly & 14-Day Forecast",
      description: "Live weather for Berlin: current temperature, feels-like, wind, the hourly and 14-day forecast, air quality and UV.",
      subject: "Berlin",
      brand: "Weathervio",
    });
    expect(issues).toEqual([]);
  });
});

describe("validateSerp — catches problems", () => {
  it("flags an over-long title + too-short description", () => {
    const issues = validateSerp({
      title: "Berlin Weather Today Hourly 16 Day Forecast Temperature Rain Wind Humidity Pressure UV",
      description: "Short.",
    });
    expect(codes(issues)).toContain("TITLE_TOO_LONG");
    expect(codes(issues)).toContain("DESC_TOO_SHORT");
  });

  it("flags brand duplication in the title", () => {
    const issues = validateSerp({ title: "Berlin Weather | Weathervio", description: "A perfectly reasonable length description about Berlin weather for testing.", brand: "Weathervio" });
    expect(codes(issues)).toContain("BRAND_IN_TITLE");
  });

  it("flags a subject truncated out of a short-enough title", () => {
    const issues = validateSerp({ title: "Weather Forecast — Today & Hourly", description: "A perfectly reasonable length description about the weather for testing purposes.", subject: "Reykjavik" });
    expect(codes(issues)).toContain("SUBJECT_MISSING");
  });

  it("flags keyword stuffing", () => {
    const issues = validateSerp({ title: "Weather Weather Weather Weather Weather", description: "A perfectly reasonable length description about the weather for testing purposes here." });
    expect(codes(issues)).toContain("TITLE_KEYWORD_STUFFING");
  });

  it("flags misleading / clickbait phrases", () => {
    const issues = validateSerp({ title: "Berlin Weather — 100% accurate forecast", description: "A perfectly reasonable length description about Berlin weather for testing purposes." });
    expect(codes(issues)).toContain("MISLEADING_PHRASE");
  });

  it("flags a title that cannibalizes a sibling page type", () => {
    // A city-weather page must not headline with the climate intent.
    const issues = validateSerp({
      pageType: "city-weather",
      title: "Berlin Climate — Weather Averages by Month",
      description: "A perfectly reasonable length description about Berlin for testing the cannibalization guard.",
      subject: "Berlin",
    });
    expect(codes(issues)).toContain("TITLE_CANNIBALIZES");
  });
});

describe("crossTypeTitleCollisions — registry titles are mutually distinct", () => {
  it("no two page types render identical example titles for the same subject", () => {
    const issues = crossTypeTitleCollisions((pt) => exampleTitle(pt, "Berlin"));
    expect(issues).toEqual([]);
  });

  it("detects an injected collision", () => {
    const issues = crossTypeTitleCollisions(() => "Same Title For Everyone");
    expect(issues.length).toBeGreaterThan(0);
    expect(issues[0].code).toBe("TITLE_COLLISION");
  });
});

describe("limits are sane", () => {
  it("title cap below description cap; mins below maxes", () => {
    expect(SERP_LIMITS.maxTitle).toBeLessThan(SERP_LIMITS.maxDescription);
    expect(SERP_LIMITS.minTitle).toBeLessThan(SERP_LIMITS.maxTitle);
    // Every registry example title fits (a real guard against future drift).
    for (const pt of PAGE_TYPES) {
      const title = exampleTitle(pt, "Berlin");
      expect(title.length, `${pt}: "${title}"`).toBeLessThanOrEqual(SERP_LIMITS.maxTitle);
    }
  });
});
