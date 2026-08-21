import { describe, expect, it } from "vitest";
import { geoQueryAliases } from "./geo-query-alias";
import { canonicalEnglishName } from "./place-i18n";
import { SEARCH_ALIASES } from "./seo/search-aliases";

// Every case below was MEASURED against the live geocoder before this module existed: each
// returned the wrong city or nothing at all. They are the regression fence for the fix.

describe("canonicalEnglishName", () => {
  it("resolves a Latin-script endonym to the English exonym", () => {
    expect(canonicalEnglishName("Roma")).toBe("Rome");
    expect(canonicalEnglishName("Firenze")).toBe("Florence");
    expect(canonicalEnglishName("Napoli")).toBe("Naples");
    expect(canonicalEnglishName("Lisboa")).toBe("Lisbon");
    expect(canonicalEnglishName("München")).toBe("Munich");
  });

  it("resolves a NON-Latin script — the case that returned zero results in every language", () => {
    expect(canonicalEnglishName("東京")).toBe("Tokyo");
    expect(canonicalEnglishName("Москва")).toBe("Moscow");
    expect(canonicalEnglishName("القاهرة")).toBe("Cairo");
    expect(canonicalEnglishName("서울")).toBe("Seoul");
    expect(canonicalEnglishName("Αθήνα")).toBe("Athens");
    expect(canonicalEnglishName("北京")).toBe("Beijing");
  });

  it("folds diacritics and case, so 'geneve' works as well as 'Genève'", () => {
    expect(canonicalEnglishName("Genève")).toBe("Geneva");
    expect(canonicalEnglishName("geneve")).toBe("Geneva");
    expect(canonicalEnglishName("GENÈVE")).toBe("Geneva");
  });

  it("returns undefined for a name that IS already the English form", () => {
    // Nothing to add — the caller must not spend a second upstream lookup on it.
    expect(canonicalEnglishName("Rome")).toBeUndefined();
    expect(canonicalEnglishName("Vienna")).toBeUndefined();
    expect(canonicalEnglishName("São Paulo")).toBeUndefined();
  });

  it("returns undefined for an unknown place and for empty input", () => {
    expect(canonicalEnglishName("Marburg")).toBeUndefined();
    expect(canonicalEnglishName("Qwxyzzyplugh")).toBeUndefined();
    expect(canonicalEnglishName("")).toBeUndefined();
    expect(canonicalEnglishName(undefined)).toBeUndefined();
  });
});

describe("geoQueryAliases", () => {
  it("offers the canonical spelling for the endonyms that used to fail", () => {
    expect(geoQueryAliases("Roma")).toContain("Rome");
    expect(geoQueryAliases("Firenze")).toContain("Florence");
    expect(geoQueryAliases("Lisboa")).toContain("Lisbon");
    expect(geoQueryAliases("Genève")).toContain("Geneva");
    expect(geoQueryAliases("東京")).toContain("Tokyo");
    expect(geoQueryAliases("Москва")).toContain("Moscow");
  });

  it("falls back to the slug table for names the exonym table does not carry", () => {
    // Not in the 267-city exonym table — these come from SEARCH_ALIASES, de-slugified.
    expect(geoQueryAliases("Danzig")).toContain("Gdansk");
    expect(geoQueryAliases("Breslau")).toContain("Wroclaw");
    expect(geoQueryAliases("Bombay")).toContain("Mumbai");
    expect(geoQueryAliases("Madras")).toContain("Chennai");
    expect(geoQueryAliases("Padova")).toContain("Padua");
  });

  it("turns a multi-word slug back into a queryable name", () => {
    expect(geoQueryAliases("Den Haag")).toContain("The Hague");
    expect(geoQueryAliases("Ciudad de México")).toContain("Mexico City");
  });

  it("is empty for a plain query, so the common case still does ONE upstream lookup", () => {
    expect(geoQueryAliases("Marburg")).toEqual([]);
    expect(geoQueryAliases("Vienna")).toEqual([]);
    expect(geoQueryAliases("Hamburg")).toEqual([]);
    expect(geoQueryAliases("")).toEqual([]);
  });

  it("never repeats the query itself, in any casing or accenting", () => {
    for (const q of ["Rome", "rome", "Genève", "geneve", "Wien", "wien"]) {
      const aliases = geoQueryAliases(q);
      expect(aliases.map((a) => a.toLowerCase())).not.toContain(q.toLowerCase());
    }
  });

  it("never returns duplicates when both tables agree", () => {
    // "roma" is in SEARCH_ALIASES *and* the exonym table; the result must still be one entry.
    expect(geoQueryAliases("Roma")).toEqual(["Rome"]);
  });

  it("covers every SEARCH_ALIASES key — the /search landing and the type-ahead must agree", () => {
    // The two search surfaces used to disagree: /search corrected "Roma" via SEARCH_ALIASES
    // while the type-ahead did not. Anything /search can resolve, the type-ahead must too.
    const uncovered = Object.keys(SEARCH_ALIASES).filter((slug) => geoQueryAliases(slug).length === 0);
    expect(uncovered).toEqual([]);
  });
});
