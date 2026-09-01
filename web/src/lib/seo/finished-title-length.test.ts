import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { clampTitle, titleWidth, TITLE_BODY_BUDGET, TITLE_BUDGET } from "./title-clamp";
import { APP_DIR } from "@/test/app-tree";

/**
 * ── The clamp has to run on the FINISHED title, not on the template ───────────────────────────
 *
 * maybeClampTitle already clamps every `*.metaTitle` value in the locale TABLES, and
 * per-place-title-length.test.ts pins that for the secondary verticals. It cannot help the titles
 * that are built by interpolating a place name into a template: the template fits, the finished
 * string does not, and a long place name is exactly what pushes it over.
 *
 * Measured live on 01.09.2026 over a 330-URL sample (10 per sitemap category), 13 titles exceeded
 * the 70 characters Ahrefs flags — and where they sat says which templates were missing the clamp:
 *
 *   6  region-qualified city pages   "Bosconia (Cundinamarca) Weather — Today, Hourly & 16-Day Forecast — Weathervio"  (78)
 *   2  airports                      "Bella Bella (Campbell Island) Airport (ZEL) Weather & Flight Category — …"      (82)
 *   2  plain city pages              "Santo Domingo Oeste Weather — Today, Hourly & 16-Day Forecast — Weathervio"      (74)
 *   2  compare                       "New York City vs Los Angeles Weather — Side-by-Side Comparison — Weathervio"     (75)
 *   1  region hub                    "Municipality of Škocjan Weather — Forecasts for Every City — Weathervio"         (71)
 *
 * The site's own budget is stricter than Ahrefs' threshold (TITLE_BUDGET 62 including the
 * " — Weathervio" suffix), so clamping to it clears the finding with room to spare.
 *
 * The AIRPORT template needed more than a clamp: it carried NO separator at all, so there was
 * nothing to drop and the clamp returned it untouched however long the airport name was. It now
 * reads "{airport} Airport ({iata}) — Weather & Flight Category" — the "{entity} — {enumeration}"
 * shape the rest of the site uses. Its 33 localized twins already separated with ": ", which the
 * clamp did not recognise either; SEPARATORS learned the colon in the same change. Both shapes are
 * in the table below so neither can regress alone.
 */

/** The real, measured titles — body only, i.e. before Next appends " — Weathervio". */
const MEASURED = [
  "Bosconia (Cundinamarca) Weather — Today, Hourly & 16-Day Forecast",
  "Gwangju (Gyeonggi-do) Weather — Today, Hourly & 16-Day Forecast",
  "Ma’anshan (Guangdong) Weather — Today, Hourly & 16-Day Forecast",
  "Santo Domingo Oeste Weather — Today, Hourly & 16-Day Forecast",
  "Des Moines (Iowa) Weather — Today, Hourly & 16-Day Forecast",
  "Bella Bella (Campbell Island) Airport (ZEL) — Weather & Flight Category",
  "AA Bere Tallo (Haliwen) Airport (ABU) — Weather & Flight Category",
  // Colon-separated, the shape the airport title takes in de/nl/sv/da/nb/is.
  "Flughafen Bella Bella (Campbell Island) (ZEL): Wetter & Flugkategorie",
  "New York City vs Los Angeles Weather — Side-by-Side Comparison",
  "Berlin vs Puerto del Carmen Weather — Side-by-Side Comparison",
  "Municipality of Škocjan Weather — Forecasts for Every City",
];

describe("clamping the finished title", () => {
  it("every measured over-long title comes back within budget, or has nothing left to drop", () => {
    const stillOver: string[] = [];
    for (const t of MEASURED) {
      const out = clampTitle(t);
      // The contract is NOT "always fits": a title whose ENTITY alone is long cannot be shortened
      // without cutting the part that has to survive. What is guaranteed is that nothing
      // droppable is left — no separator, hence no descriptive tail.
      const fits = titleWidth(out) <= TITLE_BODY_BUDGET;
      const nothingLeft = !/ [—–·-] /.test(out);
      if (!fits && !nothingLeft) stillOver.push(`${titleWidth(out)} ${out}`);
    }
    expect(stillOver, "still over budget WITH a droppable tail").toEqual([]);
  });

  // By VALUE, not by index: the list grows, and an index-keyed assertion silently starts testing
  // a different string when it does.
  it("keeps the entity — the place name always survives", () => {
    const of = (needle: string) => clampTitle(MEASURED.find((t) => t.includes(needle))!);
    expect(of("Bosconia")).toContain("Bosconia (Cundinamarca)");
    expect(of("Campbell Island) Airport")).toContain("Bella Bella (Campbell Island)");
    expect(of("Flughafen")).toContain("Bella Bella (Campbell Island)");
    expect(of("New York City")).toContain("New York City vs Los Angeles");
    expect(of("Škocjan")).toContain("Municipality of Škocjan");
  });

  it("leaves a title that already fits byte-identical", () => {
    const ok = "Marburg Weather — Today, Hourly & 16-Day Forecast";
    expect(titleWidth(ok)).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
    expect(clampTitle(ok)).toBe(ok);
  });

  it("the full SERP line stays inside the budget the hub views are held to", () => {
    for (const t of MEASURED) {
      const full = `${clampTitle(t)} — Weathervio`;
      const nothingLeft = !/ [—–·-] /.test(clampTitle(t));
      if (!nothingLeft) expect(titleWidth(full), full).toBeLessThanOrEqual(TITLE_BUDGET);
    }
  });
});

describe("the templates that build a title from a place name run it through the clamp", () => {
  // Grep, not execution: these live inside route modules that pull the place datasets, and the
  // point is that the CALL SITE is wrapped — which is exactly what was missing.
  const CASES: Array<[file: string, needle: RegExp]> = [
    [join(APP_DIR, "(en)", "weather", "[...slug]", "page.tsx"), /clampTitle\(t\.metaTitle\(label\)\)/],
    [join(APP_DIR, "(en)", "weather", "[...slug]", "page.tsx"), /clampTitle\(`\$\{reg\.regionName\}/],
    [join(APP_DIR, "(intl)", "[lang]", "weather", "[...slug]", "page.tsx"), /clampTitle\(vs \?/],
    ["src/components/seo/AirportWeatherView.tsx", /clampTitle\(s\("metaTitle"/],
    ["src/components/seo/CompareDetailView.tsx", /clampTitle\(interp\(tstr\(lang, "cmp\.metaTitle"\)/],
  ];
  for (const [file, needle] of CASES) {
    it(`${file.replace(/\\/g, "/")} clamps`, () => {
      expect(readFileSync(file, "utf8")).toMatch(needle);
    });
  }
});
