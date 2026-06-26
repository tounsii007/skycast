import { describe, it, expect } from "vitest";
import { slugify, countrySlugFromCode, comparePairSlug } from "./slug";

// slugify is the shared client+server SEO-path builder — a drift here would route
// the location-redirect menus / compare tokens to a different URL than the server
// page, so the exact folding rules are locked.
describe("slugify", () => {
  it("lowercases and joins words with single dashes", () => {
    expect(slugify("New York City")).toBe("new-york-city");
    expect(slugify("Rio de Janeiro")).toBe("rio-de-janeiro");
  });

  it("folds diacritics to ASCII", () => {
    expect(slugify("München")).toBe("munchen");
    expect(slugify("São Paulo")).toBe("sao-paulo");
    expect(slugify("Málaga")).toBe("malaga");
  });

  it("drops apostrophes and dots without inserting a dash", () => {
    expect(slugify("L'Aquila")).toBe("laquila");
    expect(slugify("Côte d'Ivoire")).toBe("cote-divoire");
    expect(slugify("St. Louis")).toBe("st-louis"); // dot removed, space → dash
  });

  it("collapses runs of symbols and trims leading/trailing dashes", () => {
    expect(slugify("  --Hello,  World!--  ")).toBe("hello-world");
    expect(slugify("a/b\\c")).toBe("a-b-c");
  });

  it("returns an empty string for symbol-only / empty input", () => {
    expect(slugify("")).toBe("");
    expect(slugify("!!!")).toBe("");
  });
});

describe("countrySlugFromCode", () => {
  it("maps an ISO-2 code to the English country slug", () => {
    expect(countrySlugFromCode("DE")).toBe("germany");
    expect(countrySlugFromCode("US")).toBe("united-states");
    expect(countrySlugFromCode("GB")).toBe("united-kingdom");
    expect(countrySlugFromCode("FR")).toBe("france");
  });

  it("is case-insensitive on the input code", () => {
    expect(countrySlugFromCode("de")).toBe("germany");
  });

  it("returns an empty string for empty input (never throws)", () => {
    expect(countrySlugFromCode("")).toBe("");
  });
});

describe("comparePairSlug", () => {
  it("always produces the SAME alphabetically-ordered slug regardless of argument order", () => {
    expect(comparePairSlug("delhi", "tokyo")).toBe("delhi-vs-tokyo");
    expect(comparePairSlug("tokyo", "delhi")).toBe("delhi-vs-tokyo"); // reverse → same URL
    expect(comparePairSlug("paris", "london")).toBe("london-vs-paris");
  });

  it("works for country-scoped tokens too (one canonical URL per comparison)", () => {
    expect(comparePairSlug("japan_tokyo", "india_delhi")).toBe("india_delhi-vs-japan_tokyo");
    expect(comparePairSlug("india_delhi", "japan_tokyo")).toBe("india_delhi-vs-japan_tokyo");
  });
});
