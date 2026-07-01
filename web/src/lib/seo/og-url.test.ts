import { describe, it, expect } from "vitest";
import { ogCityImage } from "./og-url";
import { SITE_URL } from "@/lib/site";

describe("ogCityImage", () => {
  it("builds an absolute 1200x630 card URL with the city + country", () => {
    const [img] = ogCityImage("Los Angeles", "United States");
    expect(img.url).toBe(`${SITE_URL}/og/city?c=Los+Angeles&co=United+States`);
    expect(img.width).toBe(1200);
    expect(img.height).toBe(630);
    expect(img.alt).toContain("Los Angeles");
  });

  it("omits lang for the EN default but includes it for localized cards", () => {
    expect(ogCityImage("Munich", "Germany", "en")[0].url).not.toContain("lang=");
    expect(ogCityImage("München", "Germany", "de")[0].url).toContain("lang=de");
  });

  it("URL-encodes non-ASCII place names (CJK, diacritics)", () => {
    const [img] = ogCityImage("東京", "Japan", "ja");
    expect(img.url).toContain("c=%E6%9D%B1%E4%BA%AC");
    expect(img.url).toContain("lang=ja");
  });

  it("drops an empty country rather than emitting a blank param", () => {
    expect(ogCityImage("Weathervio", "")[0].url).not.toContain("co=");
  });
});
