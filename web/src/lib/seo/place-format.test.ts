import { describe, it, expect } from "vitest";
import { countryName, countrySlug, citySlug, cityPath, cityHitMatchesSlug, cityIsIndexable, isAdminSeat, PRIMARY_CITY_MIN_POP } from "./place-format";
import type { City } from "@/lib/world-cities";

// Pure SEO formatting (no dataset). The place RESOLUTION/ranking behaviour it used to sit next
// to now lives in the Java /api/v1/places tier (covered by api PlaceRepositoryIT).
const city = (o: Partial<City>): City => ({ name: "X", countryCode: "DE", lat: 0, lon: 0, pop: 1000, ...o });

describe("place-format — country naming + slugs", () => {
  it("maps ISO codes to English names + slugs", () => {
    expect(countryName("DE")).toBe("Germany");
    expect(countryName("US")).toBe("United States");
    expect(countrySlug("DE")).toBe("germany");
    expect(countrySlug("US")).toBe("united-states");
  });

  it("citySlug folds diacritics + lowercases", () => {
    expect(citySlug(city({ name: "Zürich" }))).toBe("zurich");
    expect(citySlug(city({ name: "São Paulo" }))).toBe("sao-paulo");
  });
});

describe("place-format — cityPath (2- vs 3-level canonical)", () => {
  it("uses the DB canonical slug when present (curated exonym, not slugify(name))", () => {
    expect(cityPath(city({ name: "München", countryCode: "DE", slug: "munich" }))).toBe("/weather/germany/munich");
  });

  it("falls back to slugify(name) when no DB slug", () => {
    expect(cityPath(city({ name: "Barcelona", countryCode: "ES" }))).toBe("/weather/spain/barcelona");
  });

  it("emits a region-qualified 3-level path ONLY for a shadowed same-name twin", () => {
    const shadowed = city({ name: "Friedberg", countryCode: "DE", slug: "friedberg", region: "hesse", shadowed: true });
    expect(cityPath(shadowed)).toBe("/weather/germany/hesse/friedberg");
    // Same place but primary (not shadowed) → clean 2-level even with a region present.
    expect(cityPath({ ...shadowed, shadowed: false })).toBe("/weather/germany/friedberg");
  });
});

describe("place-format — cityHitMatchesSlug (region-hub precedence)", () => {
  // The loose city resolver is what makes aliases work AND what lets a city swallow a region hub.
  // This predicate is the cheap half of telling those apart; a false answer only means "ask the
  // region resolver", never "reject".
  it("is true for every URL the sitemap itself emits — the region resolver never runs for them", () => {
    const munich = city({ name: "München", countryCode: "DE", slug: "munich" });
    expect(cityPath(munich)).toBe("/weather/germany/munich");
    expect(cityHitMatchesSlug(munich, ["germany", "munich"])).toBe(true);
    // …including the 3-level shadowed form, whose tail is still the city slug.
    const twin = city({ name: "Friedberg", countryCode: "DE", slug: "friedberg", region: "hesse", shadowed: true });
    expect(cityPath(twin)).toBe("/weather/germany/hesse/friedberg");
    expect(cityHitMatchesSlug(twin, ["germany", "hesse", "friedberg"])).toBe(true);
  });

  it("is false when the resolver answered with a DIFFERENT place than the URL asked for", () => {
    // Measured 2026-08-28: /weather/malaysia/selangor rendered Kuala Selangor, and the region hub
    // for Selangor had no working page at all.
    const kualaSelangor = city({ name: "Kuala Selangor", countryCode: "MY", slug: "kuala-selangor" });
    expect(cityHitMatchesSlug(kualaSelangor, ["malaysia", "selangor"])).toBe(false);
  });

  it("is false for a legitimate ALIAS too — which is why a false answer may not reject on its own", () => {
    // /weather/germany/muenchen must keep resolving to Munich and canonicalising there. It reaches
    // the region resolver, finds nothing, and falls back to the city exactly as before.
    expect(cityHitMatchesSlug(city({ name: "München", countryCode: "DE", slug: "munich" }), ["germany", "muenchen"]))
      .toBe(false);
  });

  it("falls back to slugify(name) when the place carries no DB slug", () => {
    expect(cityHitMatchesSlug(city({ name: "Barcelona", countryCode: "ES" }), ["spain", "barcelona"])).toBe(true);
    expect(cityHitMatchesSlug(city({ name: "Barcelona", countryCode: "ES" }), ["spain", "catalonia"])).toBe(false);
  });
});

describe("place-format — indexability gate", () => {
  it("indexes only primary places at or above the shared population floor", () => {
    expect(PRIMARY_CITY_MIN_POP).toBe(20_000);
    expect(cityIsIndexable("XX", 19_999)).toBe(false);
    expect(cityIsIndexable("XX", 20_000)).toBe(true);
    // Der alte Boden von 2.000 darf nicht mehr tragen — sonst waere die Anhebung nur Kosmetik.
    expect(cityIsIndexable("XX", 2_000)).toBe(false);
  });

  it("never indexes shadowed same-name twins", () => {
    expect(cityIsIndexable("DE", 50_000, true)).toBe(false);
    expect(cityIsIndexable("DE", 50_000, false)).toBe(true);
  });
});

// ── Administrative seats ────────────────────────────────────────────────────
// GeoNames records NO population for 12,048 places that are the seat of an administrative
// division — district capitals, county towns, two national capitals. Gating indexability on
// population alone hid every one of them from search, although their pages carry the same full
// forecast as any other city. Status now clears the floor where size cannot.
describe("administrative seats are notable by status", () => {
  it("recognises the seat feature codes and nothing else", () => {
    // PPLG = "seat of government of a political entity" — der Regierungssitz, wenn er nicht die
    // Hauptstadt ist. Neun Zeilen im ganzen Gazetteer; ohne ihn war Brades (Montserrats
    // tatsaechlicher Regierungssitz, 1.000 Einwohner) noindex, waehrend die Insel ihre einzige
    // indexierbare Ortsseite an Plymouth hatte — seit 1997 unbewohnt.
    for (const code of ["PPLC", "PPLA", "PPLA2", "PPLA3", "PPLG"]) expect(isAdminSeat(code)).toBe(true);
    for (const code of ["PPL", "PPLX", "PPLL", "PPLS", "PPLF", "", undefined, null]) {
      expect(isAdminSeat(code), String(code)).toBe(false);
    }
  });

  it("indexes a seat that the gazetteer gives no population at all", () => {
    expect(cityIsIndexable("AF", 0, false, "PPLA2")).toBe(true);
    expect(cityIsIndexable("AF", 0, false, "PPL")).toBe(false); // ordinary place: unchanged
  });

  it("indexes a seat below the population floor", () => {
    expect(cityIsIndexable("FR", 500, false, "PPLA3")).toBe(true);
    expect(cityIsIndexable("FR", 500, false, undefined)).toBe(false);
  });

  it("does NOT override the shadow rule — a same-name twin must never compete", () => {
    expect(cityIsIndexable("DE", 0, true, "PPLA2")).toBe(false);
    expect(cityIsIndexable("DE", 500_000, true, "PPLC")).toBe(false);
  });

  it("leaves ordinary places exactly as they were", () => {
    // Am Boden entlang, nicht an einer getippten Zahl — sonst prueft dieser Test nach der
    // naechsten Anhebung wieder den falschen Wert.
    expect(cityIsIndexable("XX", PRIMARY_CITY_MIN_POP - 1)).toBe(false);
    expect(cityIsIndexable("XX", PRIMARY_CITY_MIN_POP)).toBe(true);
    expect(cityIsIndexable("XX", PRIMARY_CITY_MIN_POP - 1, false, "PPL")).toBe(false);
    expect(cityIsIndexable("XX", PRIMARY_CITY_MIN_POP, false, "PPL")).toBe(true);
  });
});
