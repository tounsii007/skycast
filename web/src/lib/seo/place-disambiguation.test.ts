import { describe, it, expect } from "vitest";
import { isAmbiguousPlace, cityLabelWithRegion, parenthesize, sameNameTwins } from "./place-disambiguation";
import type { City } from "@/lib/world-cities";

const city = (o: Partial<City>): City =>
  ({ name: "Friedberg", countryCode: "DE", slug: "friedberg", region: "bavaria",
     regionName: "Bavaria", lat: 48.35, lon: 10.98, pop: 29953, timezone: "Europe/Berlin", ...o }) as City;

describe("isAmbiguousPlace", () => {
  it("knows the slugs more than one town holds in a country", () => {
    expect(isAmbiguousPlace(city({}))).toBe(true);
    expect(isAmbiguousPlace(city({ name: "Marburg", slug: "marburg" }))).toBe(false);
  });
});

describe("cityLabelWithRegion", () => {
  it("appends the region only where the name is ambiguous", () => {
    expect(cityLabelWithRegion("Friedberg", city({}), "de")).toBe("Friedberg (Bayern)");
    expect(cityLabelWithRegion("Marburg", city({ slug: "marburg", regionName: "Hesse" }), "de")).toBe("Marburg");
  });

  it("stays silent when the twins share a region — the label would repeat, not distinguish", () => {
    // Both Rheinaus sit in Baden-Württemberg; naming it asserts a difference that is not there.
    const rheinau = city({ name: "Rheinau", slug: "rheinau", region: "baden-wurttemberg", regionName: "Baden-Württemberg" });
    expect(cityLabelWithRegion("Rheinau", rheinau, "de")).toBe("Rheinau");
  });

  it("falls back to the bare name rather than print an empty parenthesis", () => {
    expect(cityLabelWithRegion("Friedberg", city({ regionName: "" }), "de")).toBe("Friedberg");
  });
});

describe("parenthesize", () => {
  it("writes the bracket pair the language actually writes, not the one the keyboard has", () => {
    // This label is assembled at RUNTIME, so no translator ever saw it: the ASCII pair was
    // hard-coded and shipped in all 34 languages. Counted over the CJK lines of the shipped
    // tables: zh writes 829 full-width against 9 half-width, ja 799 against 0 — and ko writes
    // 700 half-width against 0. "CJK" is not one convention, and treating it as one would have
    // rewritten every Korean label.
    expect(parenthesize("济南", "山东省", "zh")).toBe("济南（山东省）");
    expect(parenthesize("大町", "長野県", "ja")).toBe("大町（長野県）");
    expect(parenthesize("광주", "경기도", "ko")).toBe("광주 (경기도)");
    expect(parenthesize("Rheinau", "Baden-Württemberg", "de")).toBe("Rheinau (Baden-Württemberg)");
  });

  it("keeps the half-width pair around a Latin qualifier, even in zh and ja", () => {
    // The nine half-width brackets in the Chinese tables all wrap a Latin abbreviation —
    // «《电信媒体法》(TMG)». A wide pair around "BCN" would be as wrong as a narrow one around 山东省,
    // so the rule tests the QUALIFIER's script and not the language alone.
    expect(parenthesize("巴塞罗那机场", "BCN", "zh")).toBe("巴塞罗那机场 (BCN)");
    expect(parenthesize("成田国際空港", "NRT", "ja")).toBe("成田国際空港 (NRT)");
  });
});

describe("sameNameTwins", () => {
  it("links the other Friedberg, with its region localized", () => {
    expect(sameNameTwins(city({}), "de", "/de")).toEqual([
      { href: "/de/weather/germany/hesse/friedberg", label: "Friedberg (Hessen)" },
    ]);
  });

  it("drops the language prefix for English, matching every other link on the page", () => {
    expect(sameNameTwins(city({}), "en", "")[0].href).toBe("/weather/germany/hesse/friedberg");
  });

  it("never links a page to itself", () => {
    const bavaria = city({});
    expect(sameNameTwins(bavaria, "de", "/de").some((t) => t.href.includes("/bavaria/"))).toBe(false);
  });

  it("links BACK from the twin, and to the bare URL the primary actually owns", () => {
    // Hesse's page must reach Bavaria's — and Bavaria's canonical is the two-level URL, so
    // pointing at /germany/bavaria/friedberg would link a page that redirects away.
    const hesse = city({ region: "hesse", regionName: "Hesse", pop: 27484 });
    expect(sameNameTwins(hesse, "de", "/de")).toEqual([
      { href: "/de/weather/germany/friedberg", label: "Friedberg (Bayern)" },
    ]);
  });

  it("returns nothing for a unique name", () => {
    expect(sameNameTwins(city({ name: "Marburg", slug: "marburg" }), "de", "/de")).toEqual([]);
  });
});
