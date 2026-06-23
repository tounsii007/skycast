import { describe, it, expect, beforeAll } from "vitest";
import { slugify, countryName, countrySlug, resolveCityPath, resolveCityLoose, resolveRegion, citiesInRegion, allRegionPaths, cityPath, topCityParams, nearbyCities, allCityPaths, cityPathCount, shadowedCityPaths } from "./locations";

describe("seo/locations slugs", () => {
  it("slugifies with diacritic folding", () => {
    expect(slugify("São Paulo")).toBe("sao-paulo");
    expect(slugify("Marburg")).toBe("marburg");
    expect(slugify("Xi’an")).toBe("xian");
    expect(slugify("Washington, D.C.")).toBe("washington-dc");
  });

  it("maps ISO codes to English country names + slugs", () => {
    expect(countryName("DE")).toBe("Germany");
    expect(countrySlug("DE")).toBe("germany");
    expect(countrySlug("FR")).toBe("france");
    expect(countrySlug("US")).toBe("united-states");
  });
});

describe("seo/locations path resolution", () => {
  // Warm the lazy index once: the first resolver call parses the ~50MB / 1.15M-place
  // dataset + builds the slug/grid maps, which can exceed a single test's default
  // 20s timeout under full-suite parallel load. Pay it here with headroom so the
  // individual assertions stay fast.
  beforeAll(() => {
    resolveCityPath(["france", "paris"]);
  }, 90_000);

  it("resolves canonical 2-level city paths", () => {
    expect(resolveCityPath(["france", "paris"])?.city.name).toBe("Paris");
    expect(resolveCityPath(["germany", "berlin"])?.city.name).toBe("Berlin");
    expect(resolveCityPath(["united-states", "new-york-city"])?.city.name).toBe("New York City");
  });

  it("accepts a 3-level (region) form + country aliases", () => {
    const r = resolveCityPath(["germany", "hessen", "frankfurt-am-main"]);
    expect(r?.region).toBe("hessen");
    expect(resolveCityPath(["usa", "new-york-city"])?.city.countryCode).toBe("US");
    expect(resolveCityPath(["uk", "london"])?.city.name).toBe("London");
  });

  it("rejects bad paths", () => {
    expect(resolveCityPath(["france"])).toBeNull();
    expect(resolveCityPath(["nowhereland", "atlantis"])).toBeNull();
    expect(resolveCityPath(["france", "a", "b", "c"])).toBeNull();
  });

  it("cityPath round-trips through the resolver", () => {
    const r = resolveCityPath(["spain", "barcelona"]);
    expect(r).not.toBeNull();
    expect(cityPath(r!.city)).toBe("/weather/spain/barcelona");
    expect(resolveCityPath(cityPath(r!.city).split("/").slice(2))?.city.name).toBe("Barcelona");
  });
});

describe("seo/locations SSG params + nearby", () => {
  it("returns N unique top-city params", () => {
    const params = topCityParams(50);
    expect(params).toHaveLength(50);
    expect(new Set(params.map((p) => p.slug.join("/"))).size).toBe(50);
    expect(params[0].slug).toHaveLength(2);
  });

  it("finds nearby cities for internal linking", () => {
    const r = resolveCityPath(["france", "paris"])!;
    const near = nearbyCities(r.city, 6);
    expect(near).toHaveLength(6);
    expect(near.every((c) => c.name !== "Paris")).toBe(true);
  });

  it("exposes deduped city paths for the sitemap", () => {
    const paths = allCityPaths();
    expect(paths.length).toBe(cityPathCount());
    expect(paths.length).toBeGreaterThan(100000);
    expect(new Set(paths).size).toBe(paths.length); // unique
    expect(paths.every((p) => p.startsWith("/weather/"))).toBe(true);
    expect(paths).toContain("/weather/france/paris");
  });
});

describe("seo/locations worldwide village coverage (GeoNames cities500)", () => {
  it("resolves small towns & villages, not just big cities", () => {
    // pop ~7k / ~12k / ~25k / ~30k / ~17k — all below the old 30k cutoff.
    expect(resolveCityPath(["germany", "colbe"])?.city.name).toBe("Cölbe");
    expect(resolveCityPath(["germany", "langgons"])?.city.name).toBe("Langgöns");
    expect(resolveCityPath(["germany", "butzbach"])?.city.name).toBe("Butzbach");
    expect(resolveCityPath(["tunisia", "douz"])?.city.name).toBe("Douz");
    expect(resolveCityPath(["tunisia", "carthage"])?.city.name).toBe("Carthage");
  });

  it("disambiguates Frankfurt am Main vs Frankfurt (Oder) by slug", () => {
    expect(resolveCityPath(["germany", "frankfurt-am-main"])?.city.name).toBe("Frankfurt am Main");
    expect(resolveCityPath(["germany", "frankfurt-oder"])?.city.name).toBe("Frankfurt (Oder)");
  });

  it("indexes the full worldwide place set (>100k)", () => {
    expect(cityPathCount()).toBeGreaterThan(100000);
  });

  it("resolveCityLoose finds a bare village slug worldwide", () => {
    expect(resolveCityLoose(["colbe"])?.city.name).toBe("Cölbe");
  });
});

describe("seo/locations region disambiguation + exonyms", () => {
  it("disambiguates same-name cities by region (Friedberg Hesse vs Bavaria)", () => {
    const h = resolveCityPath(["germany", "hesse", "friedberg"]);
    const b = resolveCityPath(["germany", "bavaria", "friedberg"]);
    expect(h?.city.region).toBe("hesse");
    expect(b?.city.region).toBe("bavaria");
    expect(h?.city.lat).not.toBe(b?.city.lat); // genuinely two different towns
    // bare /germany/friedberg → the most-populous (Bavaria, ~30k)
    expect(resolveCityPath(["germany", "friedberg"])?.city.region).toBe("bavaria");
  });

  it("gives the shadowed same-name city a region-qualified canonical path", () => {
    const h = resolveCityPath(["germany", "hesse", "friedberg"])!;
    const b = resolveCityPath(["germany", "bavaria", "friedberg"])!;
    expect(cityPath(b.city)).toBe("/weather/germany/friedberg"); // most-populous keeps clean URL
    expect(cityPath(h.city)).toBe("/weather/germany/hesse/friedberg"); // shadowed → region-qualified
  });

  it("resolves cities by exonym / alternate-language name", () => {
    expect(resolveCityPath(["france", "nizza"])?.city.name).toBe("Nice"); // German exonym
    expect(resolveCityPath(["france", "niza"])?.city.name).toBe("Nice"); // Spanish exonym
    expect(resolveCityPath(["germany", "cologne"])?.city.name).toBe("Köln");
    expect(resolveCityPath(["austria", "wien"])?.city.name).toBe("Vienna"); // local name → English canonical
    expect(resolveCityPath(["germany", "munchen"])?.city.name).toBe("Munich");
  });

  it("emits crawlable region-qualified paths for shadowed same-name cities", () => {
    const paths = shadowedCityPaths();
    expect(paths).toContain("/weather/germany/hesse/friedberg");
    expect(new Set(paths).size).toBe(paths.length); // deduped
    expect(paths.length).toBeGreaterThan(1000); // many same-name twins worldwide
  });

  it("resolves region-hub URLs and lists their cities", () => {
    const reg = resolveRegion(["germany", "hesse"]);
    expect(reg?.regionName).toBe("Hesse");
    expect(reg?.countryCode).toBe("DE");
    const cities = citiesInRegion("DE", "hesse", 80);
    expect(cities.length).toBeGreaterThan(3);
    expect(cities.every((c) => c.region === "hesse")).toBe(true);
    // Frankfurt am Main is in Hesse → should appear in the region's cities.
    expect(cities.some((c) => c.name === "Frankfurt am Main")).toBe(true);
    // A made-up 2nd segment / unknown country doesn't resolve as a region.
    expect(resolveRegion(["germany", "not-a-real-region"])).toBeNull();
    expect(resolveRegion(["nowhereland", "atlantis"])).toBeNull();
    expect(resolveRegion(["germany"])).toBeNull(); // needs exactly 2 segments
  });

  it("exposes region-hub paths for the sitemap", () => {
    const paths = allRegionPaths();
    expect(paths).toContain("/weather/germany/hesse");
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths.every((p) => p.startsWith("/weather/"))).toBe(true);
  });

  it("resolves a bare exonym slug when no real city has that exact name", () => {
    // No city is literally named "Nizza", so the bare slug falls through to the
    // exonym table → Nice. (A bare "cologne" instead matches the real US town of
    // that name — exact-name cities rightly win over exonyms for bare slugs; the
    // German city stays reachable via the country-scoped /germany/cologne.)
    expect(resolveCityLoose(["nizza"])?.city.name).toBe("Nice");
  });
});
