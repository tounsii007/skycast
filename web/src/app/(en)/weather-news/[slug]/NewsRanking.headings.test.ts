import { describe, it, expect } from "vitest";
import { RANKING_HEADINGS, RANKING_SECTION_FIELD } from "./NewsRanking";
import { TRANSLATION_LANGS } from "@/lib/seo/i18n-seo";
import { METRIC_CFG, type NewsMetric } from "@/lib/seo/news-metrics";

// The ranking table resolves its section title per LANGUAGE and per FIELD, falling back to English
// for anything missing. That fallback is silent: a page renders fully localized except for the one
// heading above the table, which reads "Warmest seas right now" in the middle of Spanish copy.
//
// It is exactly what happened. The seven newest metrics (sea, sun, fire, drought, windChill, frost,
// fog) shipped their titles in English only, so all 33 languages fell back — across every
// /weather-news page that ranks one of them — and nothing failed. This guard closes that: adding a
// metric to news-metrics.ts now fails here until its title exists in every language.

const METRICS = Object.keys(METRIC_CFG) as NewsMetric[];

describe("weather-news ranking section titles", () => {
  it("covers every metric (guards the metric list itself)", () => {
    expect(METRICS.length).toBeGreaterThan(15);
    for (const m of METRICS) expect(RANKING_SECTION_FIELD[m], `no section field for metric ${m}`).toBeTruthy();
  });

  it("is localized in every SEO language for every metric", () => {
    const gaps: string[] = [];
    for (const lang of TRANSLATION_LANGS) {
      const entry = RANKING_HEADINGS[lang];
      if (!entry) {
        gaps.push(`${lang}: absent from the table entirely`);
        continue;
      }
      const missing = METRICS.filter((m) => !entry[RANKING_SECTION_FIELD[m]]);
      if (missing.length) gaps.push(`${lang}: missing [${missing.join(", ")}]`);
    }
    expect(gaps, `ranking section titles falling back to English:\n${gaps.join("\n")}`).toEqual([]);
  });

  it("localizes the column headers that are not universal tokens", () => {
    const COLUMNS = ["rank", "city", "cond", "hilo", "wind", "temp"] as const;
    const gaps: string[] = [];
    for (const lang of TRANSLATION_LANGS) {
      const entry = RANKING_HEADINGS[lang];
      const missing = COLUMNS.filter((c) => !entry?.[c]);
      if (missing.length) gaps.push(`${lang}: missing [${missing.join(", ")}]`);
    }
    expect(gaps, `column headers falling back to English:\n${gaps.join("\n")}`).toEqual([]);
  });
});
