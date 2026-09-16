import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ForecastConfidenceCard } from "./ForecastConfidenceCard";
import type { ForecastConsensus } from "@/lib/weather/model-consensus";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";
import {
  EXPLAIN_ORDER,
  FORECAST_CONFIDENCE_COPY,
  forecastConfidenceCopy,
  modelsLine,
  type ForecastConfidenceCopy,
} from "@/lib/weather/forecast-confidence-copy";

// Until 16.09.2026 the card's copy existed in en + de only: the other languages first got it in
// English on every city page, then (v1.26.66) no card at all. Now every page language carries it,
// and the card stays off only for a language without copy.
const PAGE_LANGS: string[] = ["en", ...SEO_LANGS];
const MODELS = ["ECMWF", "ICON", "GFS", "GEM"];
const LEVELS = ["high", "medium", "low"] as const;

const consensus = (level: (typeof LEVELS)[number]) =>
  ({
    level,
    overallScore: 82,
    horizonPenalty: 0,
    availableModels: MODELS,
    metrics: [
      { key: "temperature", spread: 0.6, score: 90, unit: "°C" },
      { key: "precipitation", spread: 0, score: 100, unit: "mm" },
      { key: "wind", spread: 7.5, score: 75, unit: "km/h" },
    ],
  }) as ForecastConsensus;

/** Every text a reader can see. */
const leaves = (t: ForecastConfidenceCopy): string[] => [
  t.title,
  ...LEVELS.map((l) => t.levels[l]),
  ...LEVELS.map((l) => t.levelBody[l]),
  t.agreement,
  t.metricNames.temperature, t.metricNames.wind, t.metricNames.precipitation, t.metricNames.direction,
  t.explainSummary,
  ...EXPLAIN_ORDER.map((k) => t.explain[k]),
  t.models,
];

/** renderToStaticMarkup escapes these; compare on the escaped text. */
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

describe("ForecastConfidenceCard copy", () => {
  it("carries copy for exactly the page languages — en plus every SEO language", () => {
    expect(Object.keys(FORECAST_CONFIDENCE_COPY).sort()).toEqual([...PAGE_LANGS].sort());
  });

  it("fills every field in every language", () => {
    const shape = (t: ForecastConfidenceCopy) =>
      [t.levels, t.levelBody, t.metricNames, t.explain].map((o) => Object.keys(o).sort().join(","));
    for (const lang of PAGE_LANGS) {
      const t = forecastConfidenceCopy(lang);
      expect(t, lang).not.toBeNull();
      expect(shape(t!), `${lang}: keys`).toEqual(shape(FORECAST_CONFIDENCE_COPY.en));
      for (const s of leaves(t!)) {
        expect(typeof s, lang).toBe("string");
        expect(s.trim(), `${lang}: empty field`).not.toBe("");
        expect(s, `${lang}: stray whitespace in ${JSON.stringify(s)}`).toBe(s.trim());
      }
    }
  });

  it("keeps the model names unchanged and exactly one {list} in the models template", () => {
    for (const lang of PAGE_LANGS) {
      const t = forecastConfidenceCopy(lang)!;
      for (const m of MODELS) expect(t.explain.blend, `${lang}: ${m}`).toContain(m);
      expect(t.models.split("{list}"), `${lang}: {list}`).toHaveLength(2);
      // No other placeholder anywhere, and no score: the component prints "82/100" itself.
      expect(leaves(t).join(" ").replace("{list}", ""), lang).not.toMatch(/[{}]/);
      expect(leaves(t).join(" "), lang).not.toContain("/100");
    }
  });

  it("is translated, not English, outside en", () => {
    const en = FORECAST_CONFIDENCE_COPY.en;
    const sentences = (t: ForecastConfidenceCopy) => [
      t.title, t.explainSummary, ...LEVELS.map((l) => t.levelBody[l]), ...EXPLAIN_ORDER.map((k) => t.explain[k]),
    ];
    // Only the heading and whole sentences — a short label such as "Wind" is legitimately the same word.
    for (const lang of PAGE_LANGS.filter((l) => l !== "en")) {
      sentences(forecastConfidenceCopy(lang)!).forEach((s, i) => expect(s, `${lang} is still English`).not.toBe(sentences(en)[i]));
    }
  });

  it("joins the model list the way the page language joins one", () => {
    const line = (lang: string) => modelsLine(lang, forecastConfidenceCopy(lang)!, MODELS);
    expect(line("en")).toBe("Models include ECMWF, ICON, GFS and GEM."); // British: no serial comma
    expect(line("de")).toBe("Zu den Modellen gehören ECMWF, ICON, GFS und GEM.");
    expect(line("ja")).toContain("ECMWF、ICON、GFS、GEM");
    // Persian sets no comma before the last "و"; CLDR's pattern does (native review, 16.09.2026).
    expect(line("fa")).toContain("GFS و GEM");
    expect(line("fa")).not.toContain("، و");
    for (const lang of PAGE_LANGS) {
      for (const m of MODELS) expect(line(lang), `${lang}: ${m}`).toContain(m);
      expect(line(lang), lang).not.toContain("{list}");
    }
  });
});

describe("ForecastConfidenceCard", () => {
  it("renders in every page language, with its own copy and the score", () => {
    for (const lang of PAGE_LANGS) {
      const t = forecastConfidenceCopy(lang)!;
      for (const level of LEVELS) {
        const html = renderToStaticMarkup(<ForecastConfidenceCard consensus={consensus(level)} lang={lang} />);
        expect(html, `${lang} ${level}: score`).toContain(esc(`${t.agreement} 82/100`));
        const seen = [
          t.title, t.levels[level], t.levelBody[level],
          t.metricNames.temperature, t.metricNames.wind, t.metricNames.precipitation,
          t.explainSummary, ...EXPLAIN_ORDER.map((k) => t.explain[k]), modelsLine(lang, t, MODELS),
        ];
        for (const s of seen) expect(html, `${lang} ${level}: ${s}`).toContain(esc(s));
        expect(html, `${lang}: leftover placeholder`).not.toMatch(/\{\w+\}/);
      }
    }
  });

  it("stays off for a language without copy", () => {
    for (const lang of ["xx", "th", "he", "constructor"].filter((l) => !PAGE_LANGS.includes(l))) {
      expect(renderToStaticMarkup(<ForecastConfidenceCard consensus={consensus("high")} lang={lang} />), lang).toBe("");
    }
  });

  it("stays off when the agreement cannot be measured", () => {
    const unknown = { level: "unknown", overallScore: 0, horizonPenalty: 0, availableModels: ["Open-Meteo"], metrics: [] } as ForecastConsensus;
    expect(renderToStaticMarkup(<ForecastConfidenceCard consensus={unknown} lang="de" />)).toBe("");
  });
});
