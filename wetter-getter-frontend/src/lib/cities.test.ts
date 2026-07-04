import { describe, expect, it } from "vitest";
import { WORLD_POOL, CITIES, findCity, findCityByCountry } from "./cities";

// Every link the "Weather worldwide" grid emits is `/{locale}/wetter/{countrySlug}/{slug}`
// built from a WORLD_POOL entry. If the flagship lookup can't resolve that pair the city
// page 404s ("Diesen Ort gibt es nicht") — which is exactly what happened for Warschau
// (pool slug "warschau", DB slug "warsaw"). Guard every grid city against that regression.
describe("world-grid cities always resolve (no 404 from a grid link)", () => {
  it("resolves EVERY WORLD_POOL city by (countrySlug, slug)", () => {
    const broken = WORLD_POOL.filter((c) => !findCityByCountry(c.countrySlug, c.slug));
    expect(broken.map((c) => `${c.countrySlug}/${c.slug}`)).toEqual([]);
  });

  it("resolves EVERY WORLD_POOL city by slug alone", () => {
    const broken = WORLD_POOL.filter((c) => !findCity(c.slug));
    expect(broken.map((c) => c.slug)).toEqual([]);
  });

  it("every pool city carries the data the city page needs (coords, image, countrySlug)", () => {
    for (const c of WORLD_POOL) {
      expect(c.countrySlug, `${c.slug} countrySlug`).toBeTruthy();
      expect(Number.isFinite(c.lat) && Number.isFinite(c.lon), `${c.slug} coords`).toBe(true);
      expect(c.image, `${c.slug} image`).toBeTruthy();
    }
  });

  it("still resolves the German-exonym slugs specifically (warschau, wien, prag, moskau)", () => {
    expect(findCityByCountry("poland", "warschau")?.name).toBe("Warschau");
    expect(findCityByCountry("austria", "wien")?.name).toBe("Wien");
    expect(findCityByCountry("czechia", "prag")?.name).toBe("Prag");
    expect(findCityByCountry("russia", "moskau")?.name).toBe("Moskau");
  });

  it("CITIES still win a slug clash (richer localized country slug)", () => {
    // berlin is in both; findCity must return the CITIES entry (countrySlug 'deutschland').
    expect(findCity("berlin")?.countrySlug).toBe("deutschland");
    expect(CITIES.some((c) => c.slug === "berlin")).toBe(true);
  });
});
