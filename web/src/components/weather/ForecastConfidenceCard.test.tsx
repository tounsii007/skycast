import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ForecastConfidenceCard } from "./ForecastConfidenceCard";
import { consensusFromForecast, type ForecastConsensus } from "@/lib/weather/model-consensus";
import { blendForecastBody } from "@/lib/forecast-blend";
import { mapRawForecast, type RawForecast } from "@/lib/open-meteo";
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

// The whole path of the city page, from the Open-Meteo body to the markup. Every piece above was
// green while the card rendered on no page at all (16.09.2026): the spreads were read from a
// block Open-Meteo never suffixes. This test starts where production starts — an unsuffixed
// `current` and a per-model `hourly` — so that break cannot come back unnoticed.
describe("ForecastConfidenceCard on the city-page path", () => {
  const MEMBERS = ["best_match", "ecmwf_ifs025", "icon_seamless", "gfs_seamless", "gem_seamless"];
  const body = (perModel: Record<string, [number, number, number]>) => ({
    latitude: 52.52,
    longitude: 13.41,
    timezone: "Europe/Berlin",
    current: { time: "2026-09-16T12:15", interval: 900, temperature_2m: 17.8, wind_speed_10m: 5.6, precipitation: 0.4 },
    hourly: {
      time: ["2026-09-16T12:00"],
      ...Object.fromEntries(
        MEMBERS.flatMap((m) => {
          const [t, w, p] = perModel[m];
          return [[`temperature_2m_${m}`, [t]], [`wind_speed_10m_${m}`, [w]], [`precipitation_${m}`, [p]]];
        }),
      ),
    },
  });
  const render = (b: unknown, lang = "en") => {
    const fc = mapRawForecast(blendForecastBody(b) as RawForecast);
    return renderToStaticMarkup(<ForecastConfidenceCard consensus={consensusFromForecast(fc)} lang={lang} />);
  };

  it("renders from a real-shaped Open-Meteo body", () => {
    const html = render(
      body({
        best_match: [17.7, 5.5, 1.7],
        ecmwf_ifs025: [18.6, 6.8, 0.2],
        icon_seamless: [17.7, 5.5, 1.7],
        gfs_seamless: [18.8, 17, 0.2],
        gem_seamless: [17.5, 6.1, 2.7],
      }),
    );
    expect(html).toContain('id="forecast-confidence-title"');
    expect(html).toContain(esc("Models include ECMWF, ICON, GFS and GEM."));
  });

  it("renders when the models agree exactly (spread 0)", () => {
    const same: [number, number, number] = [12.4, 8, 0];
    const html = render(body(Object.fromEntries(MEMBERS.map((m) => [m, same])) as Record<string, [number, number, number]>), "de");
    expect(html).toContain('id="forecast-confidence-title"');
    expect(html).toContain(esc("Modellübereinstimmung 100/100"));
  });

  it("stays off for the MET Norway fallback, which carries no per-model series", () => {
    const metno = {
      latitude: 52.52,
      longitude: 13.41,
      timezone: "Europe/Berlin",
      current: { time: "2026-09-16T12:15", temperature_2m: 17.8, wind_speed_10m: 5.6, precipitation: 0.4 },
      hourly: { time: ["2026-09-16T12:00"], temperature_2m: [17.8], wind_speed_10m: [5.6], precipitation: [0.4] },
    };
    expect(render(metno)).toBe("");
  });
});
