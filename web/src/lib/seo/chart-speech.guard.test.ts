import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

/**
 * ── When a chart speaks only through colour ────────────────────────────────────────────────────
 *
 * An audit of the SEO views on 24.09.2026 sorted them into tiers. Tier 2 was the uncomfortable
 * one: fourteen views that DO draw charts — hourly strips, week rows, month rows, altitude
 * ladders, risk bars — and carried not one `sr-only` between them. Every one of those curves
 * communicated exclusively through height and hue. AirQualityHistory was the worst of it: three
 * HourlyBarStrips and four AnimatedBars, and a screenreader got the headline tiles and then
 * silence for the rest of the page.
 *
 * A bar is not content. `<div style="height:64%">` reads as nothing at all, so the reader who
 * cannot see it loses the entire answer the page exists to give — not a decoration, the answer.
 * The fix each of these views got is the same one the already-modernised views (MountainWeather,
 * FarmingWeather, SoaringWeather, Pollen …) had: next to every chart, a `<p className="sr-only">`
 * that says in words what the chart says in pixels — the spans, the peaks, the per-step values.
 *
 * This guard keeps them from sliding back. It is deliberately a SOURCE check rather than a render
 * check: the fourteen views each need a different upstream fixture to render, and the thing worth
 * pinning is structural — that the file which draws a chart also writes the sentence. The
 * per-view SSR tests assert the sentences' actual CONTENT.
 *
 * Adding a view here costs one line. Removing one needs a reason better than "the test failed".
 *
 * Two of the fourteen speak in a shape other than a sentence, deliberately, and both are worth
 * knowing about before editing this list:
 *   * ClimateRiskProfile and ClimateCityView expose their warming stripes as an sr-only TABLE.
 *     A hundred-plus years read as one prose chain would have to be listened to from the front;
 *     a table is walkable row by row.
 *   * Several views deliberately speak LESS than their chart shows, because a table or a text
 *     row beside the chart already carries the numbers — AirQualityHistory's yearly bars, the
 *     ski and best-time rows, the confidence cone. There the spoken passage adds only what the
 *     picture alone carried (a band, a grade, an anomaly). Duplicating an adjacent table into
 *     an sr-only paragraph makes a screenreader read everything twice; that is not an improvement.
 */

/** The Tier-2 views, with the minimum number of spoken passages each one owes.
 *  The count is one per CHART, not one per file: a view that draws three strips and speaks once
 *  has two silent charts left, and the whole point of the audit was that partial counts as mute. */
const SPEAKING_VIEWS: Array<{ file: string; minSpoken: number; why: string }> = [
  { file: "src/components/seo/SolarWeather.tsx", minSpoken: 3, why: "day curve, 7-day week, 12 monthly bars" },
  { file: "src/components/seo/RainNowcast.tsx", minSpoken: 2, why: "15-minute timeline, hourly probability row" },
  { file: "src/components/seo/RiverFlood.tsx", minSpoken: 1, why: "discharge outlook" },
  { file: "src/components/seo/AirQualityHistory.tsx", minSpoken: 3, why: "3 HourlyBarStrip + 4 AnimatedBars" },
  { file: "src/components/seo/ForecastConfidence.tsx", minSpoken: 1, why: "the spread/confidence row" },
  { file: "src/components/seo/FireWeather.tsx", minSpoken: 1, why: "the danger-index outlook" },
  { file: "src/components/seo/BestTimeView.tsx", minSpoken: 1, why: "the monthly suitability row" },
  { file: "src/components/seo/SurfSpotView.tsx", minSpoken: 1, why: "the spot's wave outlook" },
  { file: "src/components/seo/MountainPage.tsx", minSpoken: 1, why: "the altitude/temperature row" },
  { file: "src/components/seo/SkiView.tsx", minSpoken: 1, why: "the fresh-snow bars" },
  { file: "src/components/seo/BeachView.tsx", minSpoken: 1, why: "the beach-day outlook" },
  { file: "src/components/seo/AirportWeatherView.tsx", minSpoken: 1, why: "the flight-category outlook" },
  { file: "src/components/seo/ClimateRiskProfile.tsx", minSpoken: 1, why: "the risk bars" },
  { file: "src/components/seo/ClimateCityView.tsx", minSpoken: 1, why: "the monthly climate bars" },
];

/** Count the `sr-only` passages a file writes. A className that merely CONTAINS the token counts
 *  once — `"sr-only"`, `"mt-2 sr-only"` and the template-literal forms are all the same thing. */
function spokenPassages(src: string): number {
  return (src.match(/sr-only/g) ?? []).length;
}

describe("Tier-2 views speak their charts", () => {
  it.each(SPEAKING_VIEWS)("$file says in words what it draws ($why)", ({ file, minSpoken }) => {
    const src = readFileSync(file, "utf8");
    expect(spokenPassages(src)).toBeGreaterThanOrEqual(minSpoken);
  });

  // The audit's own headline number, kept as a single assertion so a regression anywhere in the
  // set fails loudly rather than as one quiet row among fourteen.
  it("leaves none of the fourteen mute", () => {
    const mute = SPEAKING_VIEWS.filter(({ file }) => spokenPassages(readFileSync(file, "utf8")) === 0).map((v) => v.file);
    expect(mute).toEqual([]);
  });
});
