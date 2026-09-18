import { describe, it, expect } from "vitest";
import { POLLEN_HUB_COPY, POLLEN_HUB_COPY_EN, pollenHubCopy, POLLEN_SEASON } from "./pollen-hub-copy";
import { AIR_HUB_COPY, AIR_HUB_COPY_EN, airHubCopy, AIR_LIMITS } from "./air-hub-copy";
import { SEO_LANGS } from "./i18n-seo";

/**
 * Waechter fuer die Prosa der Hubs /pollen und /air-quality (18.09.2026). Beide Seiten trugen
 * vorher ~200 Woerter und keinen Messwert; diese Tabellen sind die Haelfte, die OHNE Messung
 * auskommen muss — und damit die Haelfte, die in 34 Sprachen vollstaendig sein muss, oder die
 * Seite spricht die Sprache nicht, die ihr hreflang behauptet.
 */
const TABLES = [
  { name: "pollen", en: POLLEN_HUB_COPY_EN, loc: POLLEN_HUB_COPY, read: pollenHubCopy },
  { name: "air-quality", en: AIR_HUB_COPY_EN, loc: AIR_HUB_COPY, read: airHubCopy },
] as const;

describe.each(TABLES)("$name hub copy", ({ en, loc, read }) => {
  const KEYS = Object.keys(en);

  it("every SEO language carries the full key set", () => {
    for (const lang of SEO_LANGS) {
      expect(loc[lang], `${lang} present`).toBeTruthy();
      for (const k of KEYS) expect(loc[lang]![k], `${lang}.${k}`).toBeTruthy();
    }
  });

  it("no language silently reuses the English line", () => {
    for (const lang of SEO_LANGS) {
      for (const k of KEYS) {
        expect(loc[lang]![k], `${lang}.${k} is still English`).not.toBe(en[k]);
      }
    }
  });

  it("every placeholder of the English source survives translation", () => {
    // Ein verlorener Platzhalter ist ein Satz, der eine Zahl verspricht und keine zeigt —
    // und er faellt nur in der betroffenen Sprache auf, also nie.
    for (const k of KEYS) {
      const want = [...en[k].matchAll(/\{([a-zA-Z]+)\}/g)].map((m) => m[1]).sort();
      if (!want.length) continue;
      for (const lang of SEO_LANGS) {
        const got = [...loc[lang]![k].matchAll(/\{([a-zA-Z]+)\}/g)].map((m) => m[1]).sort();
        expect(got, `${lang}.${k}`).toEqual(want);
      }
    }
  });

  it("the explanatory paragraphs are paragraphs, not stubs", () => {
    const LONG = KEYS.filter((k) => en[k].length >= 200);
    expect(LONG.length, "the English source itself carries the long form").toBeGreaterThanOrEqual(2);
    // CJK schreibt denselben Absatz in deutlich weniger Zeichen (keine Leerzeichen, dichte
    // Schrift) — ja.seasonNote traegt 81 Zeichen und sagt alles, was die deutschen 300 sagen.
    // Ein gemeinsamer Schwellwert wuerde entweder Japanisch zu Unrecht ruegen oder fuer alle
    // anderen nichts mehr pruefen.
    const CJK = new Set(["ja", "zh", "ko"]);
    for (const lang of ["en", ...SEO_LANGS]) {
      const min = CJK.has(lang) ? 60 : 90;
      for (const k of LONG) expect(read(lang, k).length, `${lang}.${k} too short`).toBeGreaterThanOrEqual(min);
    }
  });

  it("falls back to English for an unknown language", () => {
    expect(read("xx", KEYS[0])).toBe(en[KEYS[0]]);
  });
});

describe("the data behind the two evergreen blocks", () => {
  it("the season calendar covers exactly the six allergens the pages measure", () => {
    // Ein siebtes Allergen haette keine uebersetzte Namenszeile (ps „pollen.type.*") und
    // stuende in 34 Sprachen englisch da.
    expect(POLLEN_SEASON.map((r) => r.key).sort()).toEqual(
      ["alder", "birch", "grass", "mugwort", "olive", "ragweed"],
    );
    for (const r of POLLEN_SEASON) {
      expect(r.from, `${r.key} from`).toBeGreaterThanOrEqual(1);
      expect(r.to, `${r.key} to`).toBeLessThanOrEqual(12);
      expect(r.to, `${r.key} spans forwards`).toBeGreaterThan(r.from);
    }
  });

  it("the WHO guideline is stricter than the EU limit, and 2030 sits between them", () => {
    // Das ist die ganze Aussage des Kastens. Dreht eine Zeile sich um, widerspricht die
    // Tabelle dem Absatz darueber.
    for (const r of AIR_LIMITS) {
      expect(r.who, `${r.label}`).toBeLessThan(r.eu);
      expect(r.eu2030, `${r.label} 2030`).toBeLessThan(r.eu);
      expect(r.eu2030, `${r.label} 2030`).toBeGreaterThanOrEqual(r.who);
    }
    // Die Zahlen, die der Fliesstext NAMENTLICH nennt (5 µg/m³ PM2.5, fuenfmal so hoch).
    const pm25 = AIR_LIMITS.find((r) => r.label === "PM2.5")!;
    expect(pm25.who).toBe(5);
    expect(pm25.eu).toBe(25);
  });
});
