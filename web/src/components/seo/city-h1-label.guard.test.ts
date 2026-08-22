import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Every heading on the city page must use the DISAMBIGUATED label.
 *
 * v1.20.19 appended the region for same-name places and shipped without effect: CityWeather has
 * THREE <h1> render paths — the no-data rescue, the variant branch and the main page — plus four
 * variant headings built separately. Only the rescue path was changed, which is the one a visitor
 * almost never sees, so /weather/germany/friedberg kept reading "Weather in Friedberg, Germany"
 * in production while every test passed.
 *
 * Grepping the source is crude, but it is what catches "you changed one of three call sites" —
 * a rendering test would have to reproduce all three branches to notice.
 */
const SRC = readFileSync(resolve(process.cwd(), "src/components/seo/CityWeather.tsx"), "utf8");

describe("city page headings use the disambiguated label", () => {
  it("computes the label once", () => {
    expect(SRC).toMatch(/const cityLabel = cityLabelWithRegion\(cityLoc, city, lang\)/);
  });

  it("no <h1> falls back to the raw city name", () => {
    const raw = [...SRC.matchAll(/<h1[^>]*>\{([^}]*(?:\{[^}]*\}[^}]*)*)\}<\/h1>/g)]
      .map((m) => m[1])
      .filter((expr) => /\bcityLoc\b/.test(expr));
    expect(raw, `H1 mit rohem cityLoc statt cityLabel: ${raw.join(" | ")}`).toEqual([]);
  });

  it("the variant headings (tomorrow/weekend/14-days/hourly) carry it too", () => {
    const raw = [...SRC.matchAll(/vH1 = vt\.h1[^;]*;/g)]
      .map((m) => m[0])
      .filter((line) => /\(cityLoc\)/.test(line));
    expect(raw, `Varianten-H1 ohne Label: ${raw.join(" | ")}`).toEqual([]);
  });

  it("finds all three h1 paths, so a new one cannot slip past unchecked", () => {
    // Match the RENDERED tag, not the word: line 143 mentions "<h1>" in prose.
    expect((SRC.match(/<h1 /g) ?? []).length).toBe(3);
  });
});

/**
 * The <title> carries the same duty as the H1: two "Friedberg Weather" rows in one SERP are
 * indistinguishable. Both the English route and its localized twin build titles in a plain and a
 * variant branch — four call sites, and the first pass covered exactly one of them.
 */
const ROUTES = {
  "weather/[...slug]": readFileSync(resolve(process.cwd(), "src/app/(en)/weather/[...slug]/page.tsx"), "utf8"),
  "[lang]/weather/[...slug]": readFileSync(resolve(process.cwd(), "src/app/(intl)/[lang]/weather/[...slug]/page.tsx"), "utf8"),
};

describe.each(Object.entries(ROUTES))("%s builds its <title> from the label", (name, src) => {
  it("derives the label", () => {
    // cityLabelWithRegion takes the name AS THIS PAGE WRITES IT. On the English tree the raw
    // name IS that name, so passing it is correct there. On the localized tree it has to be the
    // exonym — until v1.21.9 it was the raw name, and /de/weather/italy/rome/tomorrow shipped a
    // <title> reading "Wetter Rome morgen" under an H1 reading "Wetter in Rom morgen".
    //
    // This assertion used to demand the raw name on BOTH routes, which is how it kept the defect
    // in place while the sibling check above (CityWeather.tsx) already required the localized one.
    expect(src).toMatch(
      name.startsWith("[lang]")
        ? /const label = cityLabelWithRegion\(cityLoc, r\.city, /
        : /const label = cityLabelWithRegion\(r\.city\.name, r\.city, /,
    );
  });

  it("no metaTitle call passes the raw name", () => {
    const raw = [...src.matchAll(/metaTitle(?:\[variant!?\])?\((r\.city\.name)\)/g)].map((m) => m[0]);
    expect(raw, `metaTitle ohne Label: ${raw.join(" | ")}`).toEqual([]);
  });
});
