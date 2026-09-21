import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import colors from "tailwindcss/colors";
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

// ---------------------------------------------------------------------------------------------
// Die Stufenzeile ("High confidence") — 14 px, font-medium, also Fliesstext: WCAG AA 4,5 : 1.
// Bis v1.26.81 lag sie im hellen Thema bei 2,75–4,34 : 1 (text-*-600).
// ---------------------------------------------------------------------------------------------

type RGB = [number, number, number];

/** oklch() so, wie ein sRGB-Schirm ihn zeigt: umgerechnet und je Kanal abgeschnitten
 *  (dieselbe Rechnung wie in CurrentHero.test.tsx, dort gegen Chromium geprueft). */
function oklchToRgb(css: string): RGB {
  const m = css.match(/oklch\(([\d.]+)%\s+([\d.]+)\s+([\d.]+)\)/);
  if (!m) throw new Error(`kein oklch(): ${css}`);
  const L = Number(m[1]) / 100;
  const h = (Number(m[3]) * Math.PI) / 180;
  const a = Number(m[2]) * Math.cos(h);
  const b = Number(m[2]) * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const mi = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * mi + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * mi - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * mi + 1.707614701 * s,
  ];
  return linear.map((c) => {
    const v = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
    return Math.round(Math.min(1, Math.max(0, v)) * 255);
  }) as RGB;
}

const over = (src: RGB, alpha: number, dst: RGB): RGB =>
  src.map((c, i) => Math.round(c * alpha + dst[i] * (1 - alpha))) as RGB;
const linear8 = (c8: number) => {
  const c = c8 / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = ([r, g, b]: RGB) => 0.2126 * linear8(r) + 0.7152 * linear8(g) + 0.0722 * linear8(b);
const contrast = (x: RGB, y: RGB) => {
  const [hi, lo] = [luminance(x), luminance(y)].sort((p, q) => q - p);
  return (hi + 0.05) / (lo + 0.05);
};

const WEISS: RGB = [255, 255, 255];
const SCHWARZ: RGB = [0, 0, 0];

// Seit v1.33.39 ist die Karte GLAS wie jede andere Karte der Ortsseite (`glass`, globals.css):
// --color-panel ueber dem, was dahinter liegt. Vorher war sie ein eigener Kasten aus
// bg-black/[0.02] bzw. white/[0.03] — die einzige Karte der Seite, die anders aussah.
//  - hell: panel (weiss, 0.72) ueber dem Seitengrund #eef3fb und ueber dem dunkelsten Stand des
//    Lesbarkeitsschleiers (#eef3fb mit 0.87 ueber schwarzer Szene).
//  - dunkel: panel (rgb 17,24,43, 0.70) ueber dem Seitengrund #060914 und dem Kopfende des
//    Wolkig-Tag-Verlaufs #46506a. Der hellste Himmel (Sonne auf Klartag-Blau) ist bewusst NICHT
//    dabei: dort faellt ink-soft auf dem 0,70-Glas auf 4,13 : 1 — das gilt fuer JEDE Karte der
//    Seite gleich (app-weiter Vertrag, globals.css Kopf), nicht fuer diese. Die Stufenzeile haelt
//    auch dort (gemessen 21.09.2026), der Fliesstext war es schon vorher nicht.
const HELL_PANEL: RGB = WEISS;
const DUNKEL_PANEL: RGB = [17, 24, 43];
const KARTEN_FLAECHEN = {
  hell: {
    Seitengrund: over(HELL_PANEL, 0.72, [238, 243, 251]),
    Schleier: over(HELL_PANEL, 0.72, over([238, 243, 251], 0.87, SCHWARZ)),
  },
  dunkel: {
    Seitengrund: over(DUNKEL_PANEL, 0.7, [6, 9, 20]),
    Wolkenhimmel: over(DUNKEL_PANEL, 0.7, [0x46, 0x50, 0x6a]),
  },
} satisfies Record<string, Record<string, RGB>>;

const PALETTE = colors as unknown as Record<string, Record<string, string> | undefined>;

/** Die EINE Textfarbe eines Themas, z. B. `dark:text-rose-200`. */
function textFarbe(klassen: string[], praefix: "" | "dark:") {
  const treffer = klassen.flatMap((k) => {
    if (!k.startsWith(`${praefix}text-`)) return [];
    const name = k.slice(praefix.length + "text-".length);
    const m = name.match(/^([a-z]+)-(\d+)$/);
    const wert = m ? PALETTE[m[1]]?.[m[2]] : undefined;
    return m && wert ? [{ name, rgb: oklchToRgb(wert) }] : [];
  });
  // Genau eine je Thema: fehlt die helle Fassung, gilt die dunkle in beiden Themen.
  expect(treffer.map((t) => t.name), `${praefix}text-*`).toHaveLength(1);
  return treffer[0];
}

describe("ForecastConfidenceCard · Stufenzeile", () => {
  for (const level of LEVELS) {
    it(`holds WCAG AA for "${level}" in the light and the dark theme`, () => {
      const t = forecastConfidenceCopy("en")!;
      const html = renderToStaticMarkup(<ForecastConfidenceCard consensus={consensus(level)} lang="en" />);
      const zeile = [...html.matchAll(/<p class="([^"]*)">([^<]*)<\/p>/g)].find((m) => m[2] === esc(t.levels[level]));
      expect(zeile, `${level}: Stufenzeile`).toBeDefined();
      const klassen = zeile![1].split(/\s+/);
      for (const [thema, praefix] of [["hell", ""], ["dunkel", "dark:"]] as const) {
        const text = textFarbe(klassen, praefix);
        for (const [name, flaeche] of Object.entries(KARTEN_FLAECHEN[thema])) {
          const ratio = contrast(text.rgb, flaeche);
          expect(ratio, `${thema}: text-${text.name} (${name}) = ${ratio.toFixed(2)} : 1`).toBeGreaterThanOrEqual(4.5);
        }
      }
    });
  }

  it("measures on surfaces where the card's own body text (ink-soft) still holds AA", () => {
    const html = renderToStaticMarkup(<ForecastConfidenceCard consensus={consensus("high")} lang="en" />);
    // Die Karte benutzt die Farb-Tokens der anderen Karten, keine eigenen Schwarz/Weiss-Stufen.
    expect(html).toContain("rounded-3xl glass p-5");
    expect(html).toContain("text-ink-soft");
    expect(html).not.toMatch(/text-(black|white)\//);
    const INK_SOFT = { hell: [0x3c, 0x4a, 0x6b] as RGB, dunkel: [0xaa, 0xb4, 0xcf] as RGB };
    for (const thema of ["hell", "dunkel"] as const) {
      for (const [name, flaeche] of Object.entries(KARTEN_FLAECHEN[thema])) {
        expect(contrast(INK_SOFT[thema], flaeche), `${thema}: Fliesstext (${name})`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
