import { describe, it, expect } from "vitest";
import { slugify, countrySlugFromCode } from "./slug";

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
