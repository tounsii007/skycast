import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { slugify } from "@/lib/slug";

// /search?q= turns the typed query into a place slug. It used to do so with a PRIVATE copy of the
// slugifier that dropped diacritics instead of folding them — "Zürich" became "z-rich", matched
// nothing, and the user got "no city matched". The ASCII spelling worked, so the bug hit exactly
// the people typing their own city's real name. These tests pin both the folding itself and the
// fact that the page uses the shared implementation the place store's slugs are built with.

const page = readFileSync(resolve(process.cwd(), "src/app/search/page.tsx"), "utf8");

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
    ["Tromsø", "troms"],    // ø has no decomposition — see the known-gap test below
    ["Reykjavík", "reykjavik"],
    ["Kraków", "krakow"],
    ["Łódź", "odz"],        // Ł likewise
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

describe("known gaps (documented, not fixed here)", () => {
  // NFKD decomposes accents, but a handful of Latin letters are atomic glyphs with no combining
  // form: ø, ł, đ, ħ, ß. They fall through to the non-alphanumeric rule and become a dash, which
  // is then trimmed or collapsed. SEARCH still works — the stored slugs come from this very
  // function, so both sides agree — but the resulting URLs are mangled (/weather/poland/odz for
  // Łódź). Pinned here so that transliterating them later is a deliberate, visible change.
  it.each([
    ["Tromsø", "troms"],
    ["Łódź", "odz"],
    ["Gießen", "gie-en"],
    ["Landstraße", "landstra-e"],
  ])("%s currently slugs to %s", (typed, current) => {
    expect(slugify(typed)).toBe(current);
  });
});
