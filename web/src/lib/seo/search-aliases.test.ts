import { describe, it, expect } from "vitest";
import { SEARCH_ALIASES, hasSearchAlias, searchAliasSlug } from "./search-aliases";
import { slugify } from "@/lib/slug";

// The place store keys cities under their ENGLISH exonym. Typing the local name therefore missed
// the real city and fell through to "most populous place with that slug" — an unrelated hamlet.
// Measured against the live app before this map: 10 of 38 well-known native spellings resolved to
// the WRONG COUNTRY. These are the exact cases, pinned.

describe("native spellings reach the right city", () => {
  // Each of these was verified to land in the wrong country before the map existed.
  const REGRESSIONS: Array<[string, string, string]> = [
    ["Roma", "rome", "war Lesotho"],
    ["Wien", "vienna", "war USA"],
    ["Praha", "prague", "war Slowakei"],
    ["Milano", "milan", "war USA"],
    ["Lisboa", "lisbon", "war Kolumbien"],
    ["Antwerpen", "antwerp", "war Südafrika"],
    ["Den Haag", "the-hague", "war Südafrika"],
    ["Bruxelles", "brussels", "war Frankreich"],
    ["Genève", "geneva", "war Frankreich"],
  ];

  it.each(REGRESSIONS)("%s → %s (%s)", (typed, expected) => {
    expect(searchAliasSlug(typed)).toBe(expected);
  });

  it("folds accents and case before looking up", () => {
    for (const variant of ["Genève", "GENÈVE", "geneve", "  Genève  ".trim()]) {
      expect(searchAliasSlug(variant)).toBe("geneva");
    }
  });

  it("covers the main European exonym families", () => {
    const expected: Array<[string, string]> = [
      ["München", "munich"],
      ["Nürnberg", "nuremberg"],
      ["Firenze", "florence"],
      ["Venezia", "venice"],
      ["Napoli", "naples"],
      ["Torino", "turin"],
      ["Warszawa", "warsaw"],
      ["Moskva", "moscow"],
      ["København", "copenhagen"],
      ["Göteborg", "gothenburg"],
      ["Athina", "athens"],
      ["București", "bucharest"],
      ["Beograd", "belgrade"],
      ["Bombay", "mumbai"],
      ["Calcutta", "kolkata"],
      // Both spellings of every umlaut city — the folded native form and the ASCII transcription.
      ["Muenchen", "munich"],
      ["Koeln", "koln"],
      ["Nuernberg", "nuremberg"],
      ["Kobenhavn", "copenhagen"],
    ];
    for (const [typed, want] of expected) {
      expect(searchAliasSlug(typed), typed).toBe(want);
    }
  });
});

describe("the map stays a correction table, not a second gazetteer", () => {
  it("contains no identity entries", () => {
    // A key that maps to itself does nothing but invite drift.
    const identity = Object.entries(SEARCH_ALIASES).filter(([k, v]) => k === v);
    expect(identity, "identity aliases add noise — drop them").toEqual([]);
  });

  it("every key is already in slug form", () => {
    // Lookups happen after slugify(); a key that isn't a slug can never be hit.
    for (const key of Object.keys(SEARCH_ALIASES)) {
      expect(slugify(key), `unreachable key: ${key}`).toBe(key);
    }
  });

  it("every target is a slug too", () => {
    for (const value of Object.values(SEARCH_ALIASES)) {
      expect(slugify(value), `bad target: ${value}`).toBe(value);
    }
  });

  it("resolves in one hop — no target is itself a key", () => {
    // Chained aliases would make the result depend on iteration order.
    for (const value of Object.values(SEARCH_ALIASES)) {
      expect(value in SEARCH_ALIASES, `${value} is both a key and a target`).toBe(false);
    }
  });
});

describe("unknown queries pass through untouched", () => {
  it("returns the plain slug so normal resolution still runs", () => {
    for (const [typed, want] of [
      ["Marburg", "marburg"],
      ["Köln", "koln"],     // stored under its German name — no alias needed
      ["Sevilla", "sevilla"], // ditto: Sevilla/ES dwarfs Seville/US
      ["Plzeň", "plzen"],
      ["Tokyo", "tokyo"],
      ["Kleinkleckersdorf", "kleinkleckersdorf"],
      ["Zürich", "zurich"],
    ]) {
      expect(searchAliasSlug(typed)).toBe(want);
      expect(hasSearchAlias(typed)).toBe(false);
    }
  });

  it("survives empty and junk input", () => {
    expect(searchAliasSlug("")).toBe("");
    expect(searchAliasSlug("   ")).toBe("");
    expect(searchAliasSlug("!!!")).toBe("");
  });
});
