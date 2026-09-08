import { describe, expect, it } from "vitest";
import { NEWS_REGION_METRIC, regionChipLabel } from "./news-region-chip";
import { BUNDESLAND_TOPICS } from "./bundesland-news";
import { SEO_LANGS } from "./i18n-seo";
import { localizedRegion } from "@/lib/place-i18n";

const SUB = BUNDESLAND_TOPICS.filter((t) => !t.wholeCountry);
// SEO_LANGS fuehrt Englisch nicht — der englische Baum liegt ohne Praefix.
const LANGS = SEO_LANGS;
/** Sprachen, die in einer nichtlateinischen Schrift rendern — dort faellt ein englisches Wort auf. */
const NONLAT = ["ru", "uk", "bg", "el", "ar", "fa", "ja", "zh", "ko"];

describe("Chip-Wegweiser fuer subnationale /weather-news-Regionen", () => {
  it("findet die subnationalen Themen (sichert den Filter selbst)", () => {
    expect(SUB.length).toBeGreaterThan(100);
    // Genau zwei Metriken — die Tabelle darf nicht stillschweigend unvollstaendig werden.
    expect([...new Set(SUB.map((t) => t.kind))].sort()).toEqual(["heat", "storm"]);
  });

  it("fuehrt beide Metriken in jeder SEO-Sprache", () => {
    for (const m of ["heat", "storm"] as const) {
      const fehlt = ["en", ...LANGS].filter((l) => !NEWS_REGION_METRIC[m][l]);
      expect(fehlt, `${m}: fehlende Sprachen`).toEqual([]);
    }
  });

  it("laesst kein Metrik-Nomen eine Praeposition oder einen Ortsnamen tragen", () => {
    // Die Nomen sind aus news.<kind>.label gekuerzt, wo ein Ort fest eingebaut ist
    // („Helleaalto Euroopassa"). Bleibt davon ein Rest stehen, steht er auf JEDER Karte.
    const ORTE = /Europ|Euroop|Avrupa|Германи|Deutschland|Germany|Alemagn|Almany|أوروبا|اروپا|ヨーロッパ|欧洲|유럽|châu Âu/i;
    for (const m of ["heat", "storm"] as const) {
      for (const [lang, wort] of Object.entries(NEWS_REGION_METRIC[m])) {
        expect(wort, `${m}/${lang}`).not.toMatch(ORTE);
        expect(wort.trim(), `${m}/${lang} hat Randleerzeichen`).toBe(wort);
      }
    }
  });

  it("gibt jedem subnationalen Thema in jeder Sprache einen Chip", () => {
    const luecken: string[] = [];
    for (const lang of LANGS) {
      for (const t of SUB) {
        // Schreibt das Thema die Sprache selbst, gewinnt sein handgeschriebener Titel.
        if ((t.copy as Record<string, unknown>)[lang]) continue;
        if (!regionChipLabel(t, lang)) luecken.push(`${t.slug}/${lang}`);
      }
    }
    expect(luecken, `ohne Chip: ${luecken.slice(0, 10).join(", ")}`).toEqual([]);
  });

  it("laesst den handgeschriebenen Titel gewinnen und ruehrt Englisch nicht an", () => {
    const bayern = SUB.find((t) => t.slug === "heatwave-bayern")!;
    expect(bayern.copy.de, "Vorbedingung: Bayern schreibt Deutsch").toBeTruthy();
    expect(regionChipLabel(bayern, "de")).toBeUndefined();
    expect(regionChipLabel(bayern, "en")).toBeUndefined();
    expect(regionChipLabel(bayern, "fr")).toBe("Bavière · Canicule");
  });

  it("uebersetzt in nichtlateinischen Sprachen BEIDE Haelften", () => {
    // Der eigentliche Zweck: „Mecklenburg-Western Pomerania · Гореща вълна" waere halb
    // erledigt. Genau diese zwei Regionen fehlten, bis place-region-exonyms zwei Aliase bekam.
    const LAT = /[A-Za-z]/;
    const halb: string[] = [];
    for (const lang of NONLAT) {
      for (const t of SUB) {
        const lab = regionChipLabel(t, lang);
        if (!lab) continue;
        const [region] = lab.split(" · ");
        if (LAT.test(region)) halb.push(`${t.regionEn}/${lang}`);
      }
    }
    expect([...new Set(halb)], `unuebersetzte Regionen: ${[...new Set(halb)].slice(0, 8).join(", ")}`).toEqual([]);
  });

  it("haelt die zwei Lookup-Aliase, die diese Luecke geschlossen haben", () => {
    // Direkt an der Quelle geprueft, damit ein Ruecknehmen in place-region-exonyms.ts hier
    // auffaellt und nicht erst als englischer Name auf hunderten Stadtseiten.
    expect(localizedRegion("Mecklenburg-Western Pomerania", "ru")).toBe("Мекленбург-Передняя Померания");
    expect(localizedRegion("Castile-La Mancha", "ru")).toBe("Кастилия-Ла-Манча");
  });
});
