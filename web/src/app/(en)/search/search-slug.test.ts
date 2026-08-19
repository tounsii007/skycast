import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { slugify } from "@/lib/slug";

// /search?q= turns the typed query into a place slug. It used to do so with a PRIVATE copy of the
// slugifier that dropped diacritics instead of folding them — "Zürich" became "z-rich", matched
// nothing, and the user got "no city matched". The ASCII spelling worked, so the bug hit exactly
// the people typing their own city's real name. These tests pin both the folding itself and the
// fact that the page uses the shared implementation the place store's slugs are built with.

const page = readFileSync(resolve(process.cwd(), "src/app/(en)/search/page.tsx"), "utf8");

describe("the search page uses the shared slugifier", () => {
  it("imports slugify and does not redefine one locally", () => {
    expect(page).toMatch(/import \{ slugify \} from "@\/lib\/slug"/);
    // A local `const toSlug = …replace(/[^a-z0-9]/…)` is exactly what caused the bug.
    expect(page).not.toMatch(/const \w+\s*=\s*\(s: string\)\s*=>\s*s\.toLowerCase\(\)\.replace/);
  });

  it("applies it to both the query and the popular-city links", () => {
    // Both call sites must fold, or the popular links point at slugs that no longer resolve.
    expect((page.match(/slugify\(/g) ?? []).length).toBeGreaterThanOrEqual(2);
  });
});

describe("native spellings fold to the stored slug", () => {
  // Left: what a user types. Right: the slug the place store holds for that city.
  const CASES: Array<[string, string]> = [
    ["Zürich", "zurich"],
    ["Köln", "koln"],
    ["München", "munchen"],
    ["Malmö", "malmo"],
    ["Göteborg", "goteborg"],
    ["Ålesund", "alesund"],
    ["São Paulo", "sao-paulo"],
    ["Brasília", "brasilia"],
    ["Córdoba", "cordoba"],
    ["Bogotá", "bogota"],
    ["Tromsø", "tromso"],
    ["Reykjavík", "reykjavik"],
    ["Kraków", "krakow"],
    ["Łódź", "lodz"],
    ["Timișoara", "timisoara"],
    ["İstanbul", "istanbul"],
    ["Düsseldorf", "dusseldorf"],
    ["Genève", "geneve"],
    ["Orléans", "orleans"],
    ["A Coruña", "a-coruna"],
  ];

  it.each(CASES)("%s → %s", (typed, expected) => {
    expect(slugify(typed)).toBe(expected);
  });

  it("the ASCII spelling a user might type instead lands on the same slug", () => {
    for (const [native, slug] of [["Zurich", "zurich"], ["Sao Paulo", "sao-paulo"], ["Cordoba", "cordoba"]]) {
      expect(slugify(native)).toBe(slug);
    }
  });

  it("is idempotent — slugging an already-slugged value changes nothing", () => {
    for (const [typed] of CASES) {
      const once = slugify(typed);
      expect(slugify(once)).toBe(once);
    }
  });

  it("never emits leading, trailing or doubled dashes", () => {
    for (const s of ["  Sankt Pölten  ", "New   York  City", "--Berlin--", "L'Aquila"]) {
      const out = slugify(s);
      expect(out).not.toMatch(/^-|-$|--/);
    }
  });
});

describe("atomic Latin letters are transliterated, not dropped", () => {
  // ß, ø, ł, đ, þ, æ have no NFKD decomposition. They used to fall through to the
  // "non-alphanumeric → dash" rule and vanish, taking the searched-for keyword with them and
  // leaving URLs like /weather/poland/odz. slugify now romanises them; the stored slugs were
  // migrated to match (scripts/fix-atomic-letter-slugs.mjs), and the old spellings live on in
  // place_aliases so indexed URLs keep resolving.
  it.each([
    ["Tromsø", "tromso"],
    ["Łódź", "lodz"],
    ["Gießen", "giessen"],
    ["Landstraße", "landstrasse"],
    ["Đà Nẵng", "da-nang"],
    ["Þórshöfn", "thorshofn"],
  ])("%s → %s", (typed, want) => {
    expect(slugify(typed)).toBe(want);
  });
});
