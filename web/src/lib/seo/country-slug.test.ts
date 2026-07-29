import { describe, it, expect } from "vitest";
import { countryCcFromSlug, countryCcsFromSlug } from "./country-slug";
import { countrySlugFromCode } from "@/lib/slug";

// The app builds /weather/<country>/… and /country/<country> links from Intl.DisplayNames('en').
// The Java tier indexes several countries under a different English name, so its slug lookups miss
// the Intl slug and those pages 404'd. This reverse map recovers the ISO code from the SAME source.
describe("country-slug reverse map", () => {
  it("recovers the ISO code for Intl slugs the Java tier indexes differently", () => {
    expect(countryCcFromSlug("congo-kinshasa")).toBe("CD");
    expect(countryCcFromSlug("congo-brazzaville")).toBe("CG");
    expect(countryCcFromSlug("cote-divoire")).toBe("CI");
    expect(countryCcFromSlug("netherlands")).toBe("NL");
    expect(countryCcFromSlug("turkiye")).toBe("TR");
  });

  it("prefers the canonical code over a deprecated alias that shares the slug (CD over ZR)", () => {
    const ccs = countryCcsFromSlug("congo-kinshasa");
    expect(ccs[0]).toBe("CD"); // canonical first
    // Myanmar shares "myanmar-burma" with the deprecated BU; the array must include MM.
    expect(countryCcsFromSlug("myanmar-burma")).toContain("MM");
    // Regression: East Germany's deprecated DD sorts before DE but must never shadow it — this 404'd
    // the German region hubs (/event-weather/country/germany etc.).
    expect(countryCcFromSlug("germany")).toBe("DE");
    expect(countryCcsFromSlug("germany")).toContain("DD");
  });

  it("round-trips every real country: countrySlugFromCode(cc) → cc", () => {
    for (const cc of ["DE", "FR", "US", "JP", "BR", "CD", "NL", "TR", "CI", "HK"]) {
      const slug = countrySlugFromCode(cc);
      expect(countryCcsFromSlug(slug)).toContain(cc);
    }
  });

  it("returns null / empty for a non-country slug", () => {
    expect(countryCcFromSlug("not-a-country-xyz")).toBeNull();
    expect(countryCcsFromSlug("not-a-country-xyz")).toEqual([]);
  });
});
