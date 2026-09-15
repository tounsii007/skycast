import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { STRINGS } from "@/lib/i18n-strings";
import { EXTRA } from "@/lib/i18n-extra";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";
import { tstr } from "@/lib/i18n-server";

// Die Tagesliste der Stadtseite zeigt drei Tage und haelt den Rest hinter einem Knopf. Der
// Knopf trug bei seinem ersten Anlauf GAR KEINE Beschriftung: `nav.more` und `act.close`
// stehen in EXTRA, nicht in STRINGS, und `appS[...]` las damals nur aus STRINGS. Die erste
// Abhilfe war eine handgeschriebene Kette nur fuer diese zwei Schluessel. Seit 15.09.2026 liest
// appS selbst ueber tstr (STRINGS -> EXTRA -> Grundsprache -> en): derselbe STRINGS-allein-Weg
// hatte auch "Sunrise", "Sunset" und "Weather overview" auf die japanische Seite gebracht, weil
// ja/ko/vi/zh ihre App-Texte in EXTRA fuehren.
//
// Zwei Proben, denn eine allein taugt nicht:
//   1. Der WEG: jede `appS[...]`-Stelle in CityWeather loest in Englisch und jeder SEO-Sprache zu
//      echtem Text auf — nie leer, nie der rohe Schluessel.
//   2. Das ZIEL: die beiden Knopf-Beschriftungen sind in jeder SEO-Sprache ein eigenes Wort,
//      nicht die englische Notloesung.
const QUELLE = "src/components/seo/CityWeather.tsx";

describe("appS loest jeden Schluessel ueber tstr auf", () => {
  it("findet die Aufrufstellen ueberhaupt", () => {
    // Ohne diese Probe koennte der Scan unten still ins Leere laufen und trotzdem gruen sein.
    const src = readFileSync(QUELLE, "utf8");
    expect(src.match(/appS\[/g)?.length ?? 0).toBeGreaterThan(3);
  });

  it("liest keinen Schluessel, der in einer Sprache leer oder roh bliebe", () => {
    const src = readFileSync(QUELLE, "utf8");
    const keys = [...new Set([...src.matchAll(/appS\["([^"]+)"\]/g)].map((m) => m[1]))];
    const fehlend = keys.flatMap((k) =>
      ["en", ...SEO_LANGS].filter((l) => { const v = tstr(l, k); return !v || v === k; }).map((l) => `${l}:${k}`),
    );
    expect(fehlend, "diese Schluessel loesen ueber tstr nicht zu Text auf").toEqual([]);
  });
});

const KETTE = (lang: string, k: string): string | undefined =>
  STRINGS[lang]?.[k] ?? EXTRA[lang]?.[k] ?? EXTRA.en[k];

describe("die Beschriftungen des Aufklapp-Knopfs", () => {
  for (const k of ["nav.more", "act.close"]) {
    it(`${k} loest in allen SEO-Sprachen zu einem Wort auf`, () => {
      const fehlend = SEO_LANGS.filter((lang) => {
        const v = KETTE(lang, k);
        return !v || v === k;
      });
      expect(fehlend, `${k} fehlt in: ${fehlend.join(", ")}`).toEqual([]);
    });

    it(`${k} ist in jeder Sprache ihre eigene, nicht die englische Notloesung`, () => {
      // Die Kette endet auf Englisch. Als Netz ist das richtig, als Normalfall falsch: ein
      // deutscher Knopf mit "More" waere ein Fehler, den ein blosses "nicht leer" durchlaesst.
      // SEO_LANGS fuehrt die 33 UEBERSETZTEN Sprachen; Englisch ist die Grundfassung und
      // steht nicht darin — hier ist also jeder Treffer ein echter Rueckfall.
      const englisch = SEO_LANGS.filter((l) => !(STRINGS[l]?.[k] ?? EXTRA[l]?.[k]));
      expect(englisch, `${k} faellt auf Englisch zurueck in: ${englisch.join(", ")}`).toEqual([]);
    });
  }
});
