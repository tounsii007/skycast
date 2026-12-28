import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { slugify } from "./slug";

// The place store's `slug` column is written by the loader scripts, and the app builds and
// resolves URLs with lib/slug. Those are FOUR independent copies of the same rule, kept in sync
// only by a comment. If they drift, every affected place silently 404s or resolves to the wrong
// city — the failure is invisible until a user reports it. So: run each copy against the same
// inputs and demand identical output.

const SCRIPTS = [
  "scripts/load-geonames-db.mjs",
  "scripts/topup-geonames-db.mjs",
  "scripts/gen-world-places.mjs",
];

/** Extract a script's TRANSLITERATE table + slugify() and evaluate it in isolation. */
function slugifyFromScript(rel: string): (s: string) => string {
  const src = readFileSync(resolve(process.cwd(), rel), "utf8");
  const table = src.match(/const TRANSLITERATE = \[[\s\S]*?\n\];/);
  const fn = src.match(/function slugify\(s\) \{[\s\S]*?\n\}/);
  if (!table || !fn) throw new Error(`${rel}: no TRANSLITERATE/slugify found`);
  return new Function(`${table[0]}\n${fn[0]}\nreturn slugify;`)() as (s: string) => string;
}

// Names chosen to exercise every branch: atomic letters, combining accents, both at once,
// punctuation, spacing, and the plain ASCII case.
const NAMES = [
  "Gießen", "Landstraße", "Weißensee", "Neustadt an der Weinstraße", "Unterschleißheim",
  "Tromsø", "Ålesund", "København", "Ørsta", "Bodø",
  "Łódź", "Wrocław", "Gdańsk", "Świnoujście",
  "Đà Nẵng", "Đakovo", "Osijek",
  "Þórshöfn", "Reykjavík", "Ísafjörður",
  "İzmir", "Diyarbakır", "Kırıkkale",
  "Malmö", "Göteborg", "Zürich", "München", "Köln", "Genève", "São Paulo", "A Coruña",
  "L'Aquila", "St. Gallen", "Frankfurt am Main", "New York City", "  padded  ", "Berlin",
];

describe("all four copies of slugify agree", () => {
  it.each(SCRIPTS)("%s matches lib/slug", (rel) => {
    const scriptSlugify = slugifyFromScript(rel);
    const mismatches = NAMES.map((n) => [n, slugify(n), scriptSlugify(n)] as const).filter(
      ([, a, b]) => a !== b,
    );
    expect(
      mismatches.map(([n, a, b]) => `${n}: lib=${a} script=${b}`),
      `${rel} drifted from lib/slug — the store's slugs would no longer match the app's URLs`,
    ).toEqual([]);
  });
});

describe("atomic Latin letters are transliterated, not deleted", () => {
  // Before: the letter fell through to the non-alphanumeric rule and vanished, taking the
  // searched-for keyword with it.
  it.each([
    ["Gießen", "giessen", "gie-en"],
    ["Landstraße", "landstrasse", "landstra-e"],
    ["Weißensee", "weissensee", "wei-ensee"],
    ["Neustadt an der Weinstraße", "neustadt-an-der-weinstrasse", "neustadt-an-der-weinstra-e"],
    ["Tromsø", "tromso", "troms"],
    ["Łódź", "lodz", "odz"],
    ["København", "kobenhavn", "k-benhavn"],
    ["Đà Nẵng", "da-nang", "-a-n-ng"],
    ["Þórshöfn", "thorshofn", "-orshofn"],
  ])("%s → %s (was %s)", (name, want) => {
    expect(slugify(name)).toBe(want);
  });
});

describe("nothing else changed", () => {
  it("plain ASCII and combining accents are untouched by the new step", () => {
    expect(slugify("Berlin")).toBe("berlin");
    expect(slugify("São Paulo")).toBe("sao-paulo");
    expect(slugify("Zürich")).toBe("zurich");
    expect(slugify("A Coruña")).toBe("a-coruna");
    expect(slugify("L'Aquila")).toBe("laquila");
    expect(slugify("St. Gallen")).toBe("st-gallen");
  });

  it("stays idempotent and dash-clean", () => {
    for (const n of NAMES) {
      const once = slugify(n);
      expect(slugify(once), n).toBe(once);
      expect(once, n).not.toMatch(/^-|-$|--/);
    }
  });

  it("emits only URL-safe characters", () => {
    for (const n of NAMES) expect(slugify(n)).toMatch(/^[a-z0-9-]*$/);
  });
});
