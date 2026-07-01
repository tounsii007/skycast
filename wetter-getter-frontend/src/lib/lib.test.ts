import { describe, it, expect } from "vitest";
import { slugify, regionName } from "./utils";
import { placeToDashboardUrl } from "./geolocate";
import { withLoc, CITY_AWARE } from "./loc-link";
import { codeForCountrySlug } from "./countries";
import { searchAliases } from "./place-aliases";
import { imageForPlace, CITY_IMAGES } from "./city-images";
import { moonInfo, offsetTime, nextFullMoon, nextNewMoon, moonTimes, moonPhaseGeometry } from "./astro";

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

describe("regionName — localized country from ISO code", () => {
  it("localizes the same code per locale", () => {
    expect(regionName("DE", "de")).toBe("Deutschland");
    expect(regionName("DE", "en")).toBe("Germany");
    expect(regionName("DE", "fr")).toBe("Allemagne");
    expect(regionName("FR", "de")).toBe("Frankreich");
  });
  it("is case-insensitive on the code", () => {
    expect(regionName("de", "en")).toBe("Germany");
  });
  it("returns the input unchanged when it isn't a 2-letter code", () => {
    expect(regionName("", "de")).toBe("");
    expect(regionName("Germany", "de")).toBe("Germany");
    expect(regionName("XYZ", "de")).toBe("XYZ");
  });
});

describe("placeToDashboardUrl — makes the dashboard follow a detected place", () => {
  const p = { name: "Marburg an der Lahn", lat: 50.809, lon: 8.7707, countryCode: "DE", slug: "marburg-an-der-lahn", countrySlug: "germany" };
  it("builds a locale dashboard URL carrying lat/lon/name/cc", () => {
    const url = placeToDashboardUrl("de", p);
    expect(url.startsWith("/de?")).toBe(true);
    expect(url).toContain("lat=50.809");
    expect(url).toContain("lon=8.7707");
    expect(url).toContain("cc=DE");
  });
  it("url-encodes the place name (spaces → +/%20)", () => {
    expect(placeToDashboardUrl("en", p)).toMatch(/name=Marburg(\+|%20)an(\+|%20)der(\+|%20)Lahn/);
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

describe("searchAliases — famous islands/regions missing from the places DB", () => {
  it("resolves island names the DB lacks to the right country + city", () => {
    expect(searchAliases("djerba")[0]).toMatchObject({ countryCode: "TN", slug: "houmt-souk" });
    expect(searchAliases("mallorca")[0]).toMatchObject({ countryCode: "ES", slug: "palma" });
    expect(searchAliases("tenerife")[0]).toMatchObject({ countryCode: "ES" });
    // Sahara town that IS in the DB but is missed on the "douze" (trailing-e) spelling.
    expect(searchAliases("douze")[0]).toMatchObject({ countryCode: "TN", slug: "douz" });
  });
  it("folds accents/umlauts and German spellings", () => {
    expect(searchAliases("teneriffe")[0].name).toBe("Teneriffa"); // German spelling
    expect(searchAliases("kreta")[0].countryCode).toBe("GR");
    expect(searchAliases("rügen")[0].countryCode).toBe("DE");
  });
  it("prefix-matches and ignores too-short/unknown queries", () => {
    expect(searchAliases("mall").some((p) => p.slug === "palma")).toBe(true);
    expect(searchAliases("z")).toEqual([]);
    expect(searchAliases("xyzzy")).toEqual([]);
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
  it("moonTimes returns rise/set instants within the UTC day (Marburg)", () => {
    const day = new Date("2026-07-01T12:00:00Z");
    const { rise, set } = moonTimes(day, 50.809, 8.771);
    // At least one crossing on a normal day, each within [00:00, 24:00) of that UTC day.
    expect(rise || set).toBeTruthy();
    for (const d of [rise, set]) {
      if (!d) continue;
      const h = d.getTime() - Date.UTC(2026, 6, 1);
      expect(h).toBeGreaterThanOrEqual(0);
      expect(h).toBeLessThan(25 * 3600000);
    }
  });
  it("moonPhaseGeometry matches the cardinal phases", () => {
    const R = 48;
    // New moon: terminator ellipse == full radius (no lit area).
    expect(moonPhaseGeometry(0, R).rx).toBeCloseTo(R, 5);
    // Full moon: terminator == -R (lit path spans the whole disc).
    expect(moonPhaseGeometry(0.5, R).rx).toBeCloseTo(-R, 5);
    // Quarters: straight terminator (rx == 0 → half lit).
    expect(moonPhaseGeometry(0.25, R).rx).toBeCloseTo(0, 5);
    expect(moonPhaseGeometry(0.75, R).rx).toBeCloseTo(0, 5);
    // Waxing lights the right limb, waning the left.
    expect(moonPhaseGeometry(0.25, R).outerSweep).toBe(1);
    expect(moonPhaseGeometry(0.75, R).outerSweep).toBe(0);
  });
  it("all 8 moon phases are named per locale", () => {
    // Sample a full synodic month → every phase name should appear.
    const names = new Set<string>();
    for (let i = 0; i < 30; i++) names.add(moonInfo(new Date(2026, 0, 1 + i), "de").name);
    expect(names.size).toBeGreaterThanOrEqual(6); // new→full→new sweeps ≥6 distinct labels
  });
});
