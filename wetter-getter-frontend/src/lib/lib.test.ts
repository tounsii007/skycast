import { describe, it, expect } from "vitest";
import { slugify } from "./utils";
import { withLoc, CITY_AWARE } from "./loc-link";
import { codeForCountrySlug } from "./countries";
import { imageForPlace, CITY_IMAGES } from "./city-images";
import { moonInfo, offsetTime, nextFullMoon, nextNewMoon } from "./astro";

describe("slugify", () => {
  it("ASCII-folds (matches the GeoNames DB slugs) and hyphenates", () => {
    // NFD fold → ö becomes o (this matches the DB's stored slug 'koln', which is why
    // search returns the DB slug rather than re-slugifying).
    expect(slugify("Köln")).toBe("koln");
    expect(slugify("Frankfurt am Main")).toBe("frankfurt-am-main");
    expect(slugify("Nizza / Nice")).toBe("nizza-nice");
    expect(slugify("  São Paulo ")).toBe("sao-paulo");
  });
});

describe("withLoc — threads the active city into nav links", () => {
  it("returns the href unchanged when no location", () => {
    expect(withLoc("/de/luftqualitaet", null)).toBe("/de/luftqualitaet");
  });
  it("appends lat/lon/name/cc so sub-views follow the city", () => {
    const url = withLoc("/de/pollenflug", { name: "Paris", lat: 48.8566, lon: 2.3522, cc: "FR" });
    expect(url).toContain("/de/pollenflug?");
    expect(url).toContain("lat=48.8566");
    expect(url).toContain("lon=2.3522");
    expect(url).toContain("name=Paris");
    expect(url).toContain("cc=FR");
  });
  it("marks the city-specific sections as city-aware (and not the overview)", () => {
    expect(CITY_AWARE.has("luftqualitaet")).toBe(true);
    expect(CITY_AWARE.has("pollenflug")).toBe(true);
    expect(CITY_AWARE.has("14-tage-wetter")).toBe(true);
    expect(CITY_AWARE.has("orte")).toBe(false);
    expect(CITY_AWARE.has("einstellungen")).toBe(false);
  });
});

describe("codeForCountrySlug — localized country resolution", () => {
  it("resolves de/en/fr country slugs to the same ISO code", () => {
    expect(codeForCountrySlug("spanien")).toBe("ES");
    expect(codeForCountrySlug("spain")).toBe("ES");
    expect(codeForCountrySlug("espagne")).toBe("ES");
    expect(codeForCountrySlug("deutschland")).toBe("DE");
    expect(codeForCountrySlug("allemagne")).toBe("DE");
    expect(codeForCountrySlug("frankreich")).toBe("FR");
  });
  it("returns undefined for unknown slugs", () => {
    expect(codeForCountrySlug("atlantis")).toBeUndefined();
  });
});

describe("imageForPlace — resolution priority + no broken subjects", () => {
  it("prefers a curated city image", () => {
    expect(imageForPlace("berlin", "DE", "Berlin")).toContain(CITY_IMAGES["berlin"]);
  });
  it("falls back to the country image, then a pool image", () => {
    const country = imageForPlace("some-small-town", "FR", "Some Small Town");
    expect(country).toMatch(/images\.unsplash\.com\/photo-/);
    const pool = imageForPlace("xyz", "ZZ" /* unknown country */, "Xyz");
    expect(pool).toMatch(/images\.unsplash\.com\/photo-/);
  });
  it("is deterministic for the same input", () => {
    expect(imageForPlace("aaa", undefined, "Aaa")).toBe(imageForPlace("aaa", undefined, "Aaa"));
  });
});

describe("astro", () => {
  it("moonInfo is localized and within range", () => {
    const d = new Date("2026-07-01T12:00:00Z");
    expect(moonInfo(d, "de").illumination).toBeGreaterThanOrEqual(0);
    expect(moonInfo(d, "de").illumination).toBeLessThanOrEqual(100);
    expect(moonInfo(d, "en").name).toMatch(/moon|crescent|quarter|gibbous/i);
    expect(moonInfo(d, "de").name).toMatch(/mond|sichel|halbmond/i);
  });
  it("offsetTime adds minutes and wraps within a day", () => {
    expect(offsetTime("05:12", 60)).toBe("06:12");
    expect(offsetTime("21:32", 30)).toBe("22:02");
    expect(offsetTime("23:50", 20)).toBe("00:10");
    expect(offsetTime("00:10", -20)).toBe("23:50");
  });
  it("next full/new moon are in the future", () => {
    const now = new Date("2026-07-01T00:00:00Z");
    expect(nextFullMoon(now).getTime()).toBeGreaterThan(now.getTime());
    expect(nextNewMoon(now).getTime()).toBeGreaterThan(now.getTime());
  });
});
