import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { dailyYieldFromGhiSumMj, MJ_PER_KWH } from "@/lib/solar";
import { fireTodayFromDaily } from "@/lib/fire-server";
import { sprayWindowOf } from "@/lib/farming-server";
import { curatedHubCities } from "@/lib/seo/hub-city-pool";
import { hubMetricLabel } from "@/lib/seo/hub-metric-label";
import { HUB_METRIC_VIEWS, hasHubMetric } from "@/lib/seo/hub-metric-views";
import { viewCityTarget, VIEW_BASE_PATH } from "@/lib/seo/internal-links";
import { inSuggestScope } from "@/lib/seo/suggest-scope";
import { SEO_LANGS, type PageLang } from "@/lib/seo/i18n-seo";

// Waechter zum Befund vom 02.10.2026: acht Vertikalen-Hubs trugen null Messwerte im ausgelieferten
// HTML, und auf fuenfzehn Hubs war die FAQ-Ueberschrift das erste <h2> der Seite. Beides ist
// lautlos — eine Seite mit 330 Woertern und ohne eine Zahl antwortet 200 und sieht im Browser
// vollstaendig aus. Die Pruefungen hier fassen die Teile, die ohne Netz pruefbar sind.

describe("dailyYieldFromGhiSumMj", () => {
  it("rechnet MJ/m² in kWh/kWp mit denselben Faktoren wie die Klimatologie", () => {
    // 20 MJ/m² = 5,56 kWh/m²; Faktor 1,12 (Neigungsgewinn) x 0,8 (PR) x 0,95 (thermisch) = 0,851.
    const ghiKwh = 20 / MJ_PER_KWH;
    expect(dailyYieldFromGhiSumMj(20)).toBeCloseTo(ghiKwh * 1.12 * 0.8 * 0.95, 1);
  });

  it("ist monoton und liefert fuer die Nacht null Ertrag, nicht null als Fehlwert", () => {
    expect(dailyYieldFromGhiSumMj(0)).toBe(0);
    expect(dailyYieldFromGhiSumMj(30)!).toBeGreaterThan(dailyYieldFromGhiSumMj(10)!);
  });

  it("gibt `null` zurueck, wo keine Messung vorliegt — nie eine Null und nie einen Strich", () => {
    for (const bad of [null, undefined, Number.NaN, Number.POSITIVE_INFINITY, -1]) {
      expect(dailyYieldFromGhiSumMj(bad as number | null)).toBeNull();
    }
  });
});

describe("fireTodayFromDaily", () => {
  const dates = ["2026-09-22", "2026-09-23", "2026-09-24", "2026-09-25", "2026-09-26"];
  const dry = [0, 0, 0, 0, 0];
  const hot = [34, 34, 34, 34, 34];
  const rhLow = [18, 18, 18, 18, 18];
  const windy = [30, 30, 30, 30, 30];

  it("traegt die Trockenheit der Vortage in den heutigen Wert", () => {
    const after5Dry = fireTodayFromDaily(dates, hot, rhLow, windy, dry, "2026-09-26");
    // Dieselbe Lage, aber gestern hat es geregnet: der Zaehler steht wieder bei 1.
    const afterRain = fireTodayFromDaily(dates, hot, rhLow, windy, [0, 0, 0, 8, 0], "2026-09-26");
    expect(after5Dry).not.toBeNull();
    expect(afterRain).not.toBeNull();
    expect(after5Dry!.daysSinceRain).toBe(5);
    expect(afterRain!.daysSinceRain).toBe(1);
    expect(after5Dry!.score).toBeGreaterThan(afterRain!.score);
  });

  it("liest den HEUTIGEN Tag, nicht den ersten der Reihe", () => {
    const today = fireTodayFromDaily(dates, [10, 10, 10, 10, 40], rhLow, windy, dry, "2026-09-26");
    const first = fireTodayFromDaily(dates, [10, 10, 10, 10, 40], rhLow, windy, dry, "2026-09-22");
    expect(today!.score).toBeGreaterThan(first!.score);
  });

  it("gibt `null` ohne Reihe, ohne heutigen Tag und ohne jeden Treiber", () => {
    expect(fireTodayFromDaily([], [], [], [], [], "2026-09-26")).toBeNull();
    expect(fireTodayFromDaily(dates, hot, rhLow, windy, dry, "2030-01-01")).toBeNull();
    expect(fireTodayFromDaily(dates, [null, null, null, null, null], [null, null, null, null, null], [null, null, null, null, null], dry, "2026-09-26")).toBeNull();
  });

  it("stuft dieselbe Lage in dieselbe Stufe wie die Ortsseite ein", () => {
    const extreme = fireTodayFromDaily(dates, [40, 40, 40, 40, 40], [10, 10, 10, 10, 10], [50, 50, 50, 50, 50], dry, "2026-09-26");
    const calm = fireTodayFromDaily(dates, [8, 8, 8, 8, 8], [95, 95, 95, 95, 95], [2, 2, 2, 2, 2], [9, 9, 9, 9, 9], "2026-09-26");
    expect(extreme!.danger).toBe("extreme");
    expect(calm!.danger).toBe("low");
  });
});

describe("sprayWindowOf", () => {
  it("folgt denselben Schwellen, die die Ortsseite fuehrt", () => {
    expect(sprayWindowOf(5, 0)).toBe("good");
    expect(sprayWindowOf(18, 0)).toBe("marginal");
    expect(sprayWindowOf(5, 2)).toBe("marginal");
    expect(sprayWindowOf(30, 0)).toBe("poor");
    expect(sprayWindowOf(5, 9)).toBe("poor");
  });

  it("urteilt noch, wenn EINE Groesse fehlt, und schweigt nur, wenn beide fehlen", () => {
    expect(sprayWindowOf(30, null)).toBe("poor");
    expect(sprayWindowOf(null, 9)).toBe("poor");
    expect(sprayWindowOf(null, null)).toBeNull();
    expect(sprayWindowOf(Number.NaN, undefined)).toBeNull();
  });
});

describe("curatedHubCities (die Reserve, wenn der Ortsspeicher schweigt)", () => {
  it("liefert die angefragte Zahl und keinen Pfad doppelt", () => {
    const cities = curatedHubCities("heatstress", 24, 3);
    expect(cities.length).toBe(24);
    expect(new Set(cities.map((c) => c.path)).size).toBe(24);
  });

  it("bleibt im Betreiberzuschnitt und traegt brauchbare Koordinaten", () => {
    for (const c of curatedHubCities("surf", 24, 3)) {
      expect(inSuggestScope(c.countryCode)).toBe(true);
      expect(Number.isFinite(c.lat) && Number.isFinite(c.lon)).toBe(true);
      expect(c.path.startsWith("/weather/")).toBe(true);
    }
  });

  it("ist deterministisch je Ansicht und je Ansicht verschieden", () => {
    expect(curatedHubCities("fire", 12).map((c) => c.path)).toEqual(curatedHubCities("fire", 12).map((c) => c.path));
    expect(curatedHubCities("fire", 12).map((c) => c.path)).not.toEqual(curatedHubCities("solar", 12).map((c) => c.path));
  });

  it("haelt die Obergrenze je Land ein", () => {
    const per = new Map<string, number>();
    for (const c of curatedHubCities("uv", 24, 3)) per.set(c.countryCode, (per.get(c.countryCode) ?? 0) + 1);
    for (const n of per.values()) expect(n).toBeLessThanOrEqual(3);
  });
});

describe("hubMetricLabel", () => {
  // DIE FALLE: „jeder Schluessel loest sich auf" prueft sich selbst, wenn man nur abfragt, ob ein
  // String zurueckkommt — ps() und tstr() geben bei einem unbekannten Schluessel den SCHLUESSEL
  // zurueck. Also gegen den Schluessel pruefen, nicht gegen die Leere.
  it("loest in allen Sprachen zu echtem Text auf, nie zum Schluessel", () => {
    const keyish = /^[a-z]+\.[A-Za-z0-9.]+$/;
    for (const lang of SEO_LANGS as readonly PageLang[]) {
      for (const view of HUB_METRIC_VIEWS) {
        const label = hubMetricLabel(view, lang);
        expect(label, `${view} / ${lang}`).toBeTruthy();
        expect(keyish.test(label), `${view} / ${lang} = ${label}`).toBe(false);
      }
    }
  });

  it("gibt verschiedenen Ansichten verschiedene Beschriftungen", () => {
    const labels = HUB_METRIC_VIEWS.map((v) => hubMetricLabel(v, "de"));
    expect(new Set(labels).size).toBe(HUB_METRIC_VIEWS.length);
  });
});

describe("Die Ansichten mit eigener Kennzahl", () => {
  it("verlinken ihre EIGENEN Unterseiten, nicht /weather", () => {
    for (const view of HUB_METRIC_VIEWS) {
      const base = VIEW_BASE_PATH[view];
      expect(base, view).toBeTruthy();
      const target = viewCityTarget(view, "/weather/germany/marburg-an-der-lahn");
      expect(target, view).toBe(`${base}/germany/marburg-an-der-lahn`);
    }
  });

  it("hasHubMetric kennt genau diese sechs", () => {
    expect(HUB_METRIC_VIEWS.every(hasHubMetric)).toBe(true);
    // aviation und severe sind anders gebaut (Flughaefen / Laender) und laufen ueber eigene Bloecke.
    for (const other of ["aviation", "severe", "map", "pollen", ""]) expect(hasHubMetric(other)).toBe(false);
  });
});

// ── Quelltext-Waechter: der Werteblock sitzt auf der Seite, und die FAQ sitzt zuletzt ──────────
//
// Befund D des Auftrags: auf fuenfzehn Hubs war die FAQ-Ueberschrift das erste <h2> des
// Seiteninhalts. Das ist nichts, was ein Laufzeittest sieht — es ist die Reihenfolge zweier
// Zeilen in einer Route. Also hier, am Quelltext, wo es auffaellt, wenn jemand eine Zeile
// zurueckschiebt.
const ROOT = "src/app";

/** Beide Fassungen einer Route: die unpraefixierte und der /<lang>-Zwilling. */
function routesOf(segment: string): string[] {
  return [`${ROOT}/(en)/${segment}/page.tsx`, `${ROOT}/(intl)/[lang]/${segment}/page.tsx`].filter(existsSync);
}

const METRIC_HUBS = ["heat-stress", "uv-index", "solar-weather", "fire-weather", "farming-weather", "surf-weather"];

/** Die fuenfzehn Hubs aus Befund D, mit dem Namen ihrer FAQ-Komponente. */
const FAQ_HUBS: Array<[string, string]> = [
  ...METRIC_HUBS.map((s) => [s, "ViewFaq"] as [string, string]),
  ["aviation-weather", "ViewFaq"],
  ["severe-weather", "ViewFaq"],
  ["climate", "ViewFaq"],
  ["weather-copilot", "ViewFaq"],
  ["weather-map", "ViewFaq"],
  ["weather-map-forecast/[[...slug]]", "ViewFaq"],
  ["long-range-forecast", "ViewFaq"],
  ["wind-energy", "ViewFaq"],
  ["professional-weather", "ProFaq"],
];

describe("Hub-Routen", () => {
  it("fuehren die FAQ NACH dem Verweis-Raster — sie ist der letzte Abschnitt, nicht der erste", () => {
    let checked = 0;
    for (const [segment, faqTag] of FAQ_HUBS) {
      const routes = routesOf(segment);
      expect(routes.length, segment).toBeGreaterThan(0);
      for (const route of routes) {
        const src = readFileSync(route, "utf8");
        const faq = src.indexOf(`<${faqTag}`);
        const explore = src.indexOf("<ViewExplore");
        expect(faq, `${route}: <${faqTag}> fehlt`).toBeGreaterThan(-1);
        expect(explore, `${route}: <ViewExplore> fehlt`).toBeGreaterThan(-1);
        expect(faq, `${route}: die FAQ steht VOR dem Verweis-Raster`).toBeGreaterThan(explore);
        checked++;
      }
    }
    expect(checked).toBeGreaterThanOrEqual(28);
  });

  it("tragen auf den sechs Kennzahl-Hubs den Werteblock und den Nahbereich", () => {
    for (const segment of METRIC_HUBS) {
      for (const route of routesOf(segment)) {
        const src = readFileSync(route, "utf8");
        expect(src, `${route}: ViewHubBoard fehlt`).toContain("<ViewHubBoard");
        expect(src, `${route}: ViewHubNearby fehlt`).toContain("<ViewHubNearby");
        // Mit Live-Werten darf die Seite nicht einen Tag lang stehen: eine gefuehlte Temperatur
        // von gestern ist nicht alt, sie ist falsch.
        expect(src, `${route}: revalidate zu lang fuer Live-Werte`).toContain("export const revalidate = 1800;");
      }
    }
  });

  it("tragen auf /aviation-weather und /severe-weather ihren eigenen Block", () => {
    for (const route of routesOf("aviation-weather")) {
      expect(readFileSync(route, "utf8"), route).toContain("<AviationHubBoard");
    }
    for (const route of routesOf("severe-weather")) {
      const src = readFileSync(route, "utf8");
      expect(src, route).toContain("<SevereCountryBoard");
      // Der verdraengte englische Block darf nicht zurueckkommen: er stand nur auf /severe-weather,
      // mit englischer Ueberschrift und englischen Laendernamen, und auf den 33 Zwillingen gar nicht.
      expect(src, `${route}: festverdrahtete englische Ueberschrift`).not.toContain("Official weather warnings by country");
    }
  });
});
