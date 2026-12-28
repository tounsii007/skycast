import { describe, it, expect } from "vitest";
import { collectionProse } from "./collection-live";
import { collectionTemplates } from "./collection-facts-locales";
import { TRANSLATION_LANGS, type PageLang } from "./i18n-seo";

// WAECHTER: eine Gipfel- oder Skiseite darf keine Formulierung nehmen, die eine ORTSPRAEPOSITION
// vor den Namen setzt. Die Vorlagen sind fuer STAEDTE geschrieben, und auf einem Gipfel kommt
// daraus "In Mount Everest steigt der UV-Index" oder "Am windigsten ist es in Glittertind" — im
// Deutschen falsch (am Everest, auf dem Glittertind), und in jeder Sprache mit Kasus oder Artikel
// ebenso. Die Vorlagen, deren Platzhalter im Subjekt oder hinter dem Nomen steht, tragen dieselbe
// Auskunft ohne diese Annahme.
//
// Geprueft wird an der AUSGEWAEHLTEN Formulierung, nicht an der Liste: welche Variante eine Seite
// bekommt, haengt am Seitenschluessel, also werden vierzig Schluessel durchprobiert.

const peak = (name: string, lat: number, lon: number, elevationM: number, t: number, wind: number, uv: number) => ({
  name,
  lat,
  lon,
  elevationM,
  brief: { temperature: t, windSpeed: wind, uvIndexMax: uv, precipProbMax: 10, weatherCode: 1 } as never,
  seaTempC: null,
});

/** Eine Liste, die JEDE Faktenart ausloest: Nord-Sued-Spanne, Hoehe, Spanne, Sturm, hohes UV. */
const PEAKS = [
  peak("Mount Everest", 27.99, 86.93, 8849, -33, 62, 9),
  peak("Glittertind", 61.65, 8.56, 2452, -7, 48, 8),
  peak("Mont Blanc", 45.83, 6.86, 4806, -8, 20, 7),
  peak("Rigi", 47.06, 8.49, 1798, 9, 12, 6),
  peak("Table Mountain", -33.96, 18.4, 1085, 17, 30, 10),
  peak("Mount Ruapehu", -39.28, 175.57, 2797, -6, 35, 8),
];

const SEEDS = Array.from({ length: 40 }, (_, i) => `mountain:country:probe-${i}`);

/** Die Vorlage als Satz-MUSTER: Sonderzeichen entschaerft, jeder Platzhalter ein Joker.
 *
 *  Nur den Anfang zu vergleichen reicht nicht — im Vietnamesischen beginnen mehrere Vorlagen
 *  mit "Hom nay" ("heute"), und der Vergleich flaggte damit die erlaubte mit. */
function shapeOf(tpl: string): RegExp {
  const escaped = tpl.replace(/[.*+?^${}()|[\]\\]/g, (c) => `\\${c}`);
  return new RegExp(escaped.replace(/\\\{\w+\\\}/g, "[^.。]*?"));
}

const FORBIDDEN_KEYS = ["uvTop.2", "windTop", "spread.3", "warmest", "warmest.2", "warmest.3"] as const;

const prose = (lang: PageLang, vertical: "mountain" | "city", seedKey: string) =>
  collectionProse(PEAKS as never, { lang, vertical, region: "Probe", seedKey, total: 53, geoAll: PEAKS as never });

describe("Gipfel-Absatz: keine Formulierung mit Ortspraeposition", () => {
  it("meidet die Stadt-Formulierungen in allen Sprachen", () => {
    let produced = 0;
    for (const lang of ["en", ...TRANSLATION_LANGS] as const) {
      const dict = collectionTemplates(lang);
      const shapes = FORBIDDEN_KEYS.map((k) => dict[k])
        .filter((v): v is string => typeof v === "string" && v.length > 0)
        .map(shapeOf);
      expect(shapes.length, `${lang} traegt keine der gepruefte Vorlagen`).toBeGreaterThan(0);
      for (const seedKey of SEEDS) {
        const text = prose(lang, "mountain", seedKey);
        expect(text.length, `${lang} leer`).toBeGreaterThan(0);
        produced++;
        for (const shape of shapes) {
          expect(shape.test(text), `${lang} / ${seedKey}: verbotene Satzform ${shape}`).toBe(false);
        }
      }
    }
    // Nicht leerlaufen.
    expect(produced).toBe(SEEDS.length * (TRANSLATION_LANGS.length + 1));
  });

  it("die Pruefung ist nicht blind: als Stadt-Vertikale faellt sie durch", () => {
    // Dieselbe Liste als Stadt: dort sind die Formulierungen erlaubt, also MUSS mindestens einer
    // der vierzig Schluessel eine davon waehlen. Faellt das aus, prueft der Test oben nichts.
    const dict = collectionTemplates("de");
    const shapes = FORBIDDEN_KEYS.map((k) => dict[k]).filter((v): v is string => !!v).map(shapeOf);
    const seen = SEEDS.some((seedKey) => shapes.some((s) => s.test(prose("de", "city", seedKey))));
    expect(seen, "keine der verbotenen Formulierungen war ueberhaupt erreichbar").toBe(true);
  });

  it("der Absatz traegt trotzdem mehr als den Zaehlsatz", () => {
    // Der Grund der ganzen Aenderung: vor ihr liess der Regex-Filter am Berg genau EINE
    // Faktenart durch (`windTop`), und /mountains/country/switzerland trug damit den einen
    // Satz "This page follows 53 summits." unter 53 Gipfeln.
    for (const lang of ["en", "de", "fr", "ja"] as const) {
      const text = prose(lang, "mountain", "mountain:country:switzerland");
      const sentences = text.split(/(?<=[.!?。])\s*/).filter((x) => x.trim().length > 2);
      expect(sentences.length, `${lang}: ${text}`).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("der Zaehlsatz einer Stichprobe", () => {
  it("nennt keine Stueckzahl, wenn nur ein Teil der Seite gemessen wurde", () => {
    // /de/mountains/continent/europe trug "Fuer heute stehen 120 von 120 ohne nennenswerten
    // Regen" unter einer Liste mit 416 Gipfeln: `dryCount` zaehlt die GEMESSENEN Eintraege.
    const dict = collectionTemplates("de");
    const shapes = ["dryCount", "dryCount.2"].map((k) => dict[k]).filter((v): v is string => !!v).map(shapeOf);
    expect(shapes.length).toBeGreaterThan(0);
    for (const seedKey of SEEDS) {
      const sampled = collectionProse(PEAKS as never, { lang: "de", vertical: "mountain", region: "Probe", seedKey, total: 416, geoAll: PEAKS as never });
      for (const s of shapes) expect(s.test(sampled), `${seedKey}: Stueckzahl ueber einer Stichprobe`).toBe(false);
    }
  });

  it("nennt sie weiterhin, wenn die gemessene Liste DIE Seite ist", () => {
    const dict = collectionTemplates("de");
    const shapes = ["dryCount", "dryCount.2"].map((k) => dict[k]).filter((v): v is string => !!v).map(shapeOf);
    // Trockene Liste, vollstaendig gemessen: dann darf der Satz kommen.
    //
    // Die Liste muss ARM an anderen Fakten sein, sonst gewinnt der Zaehlsatz den Platz nie:
    // `dryCount` hat die niedrigste Aussagekraft (0,44) und der Absatz nimmt nur drei Fakten.
    // Also drei Gipfel dicht beieinander (keine Nord-Sued-Spanne), gleich warm (keine Spanne),
    // windstill und ohne UV — dann bleiben Hoehe und Trockenheit.
    const dry = [
      peak("Rigi", 47.06, 8.49, 1798, 6, 8, 2),
      peak("Pilatus", 46.98, 8.25, 2128, 6, 7, 2),
      peak("Titlis", 46.77, 8.44, 3238, 5, 9, 2),
    ];
    const seen = SEEDS.some((seedKey) =>
      shapes.some((s) => s.test(collectionProse(dry as never, { lang: "de", vertical: "mountain", region: "Probe", seedKey, total: dry.length, geoAll: dry as never }))),
    );
    expect(seen, "der Satz war ueberhaupt nicht erreichbar").toBe(true);
  });
});
