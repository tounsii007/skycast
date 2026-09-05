import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import { STRINGS } from "@/lib/i18n-strings";
import { EXTRA } from "@/lib/i18n-extra";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";

// Die Tagesliste der Stadtseite zeigt drei Tage und haelt den Rest hinter einem Knopf. Der
// Knopf trug bei seinem ersten Anlauf GAR KEINE Beschriftung: `nav.more` und `act.close`
// stehen in EXTRA, nicht in STRINGS, und die Zeile daneben las nur aus STRINGS (`appS[...]`).
// Herausgekommen ist ein leerer Knopf — in 34 Sprachen gleich kaputt, und sichtbar nur, wenn
// man genau hinsieht.
//
// Zwei Proben, denn eine allein taugt nicht:
//   1. Der WEG: keine `appS[...]`-Stelle in CityWeather darf einen Schluessel lesen, den
//      STRINGS nicht hat. Das ist der Fehler, der passiert ist.
//   2. Das ZIEL: die beiden Beschriftungen loesen in jeder SEO-Sprache zu einem eigenen Wort
//      auf, nicht zur englischen Notloesung.
const QUELLE = "src/components/seo/CityWeather.tsx";

describe("appS liest nur, was in STRINGS steht", () => {
  it("findet die Aufrufstellen ueberhaupt", () => {
    // Ohne diese Probe koennte der Scan unten still ins Leere laufen und trotzdem gruen sein.
    const src = readFileSync(QUELLE, "utf8");
    expect(src.match(/appS\[/g)?.length ?? 0).toBeGreaterThan(3);
  });

  it("liest keinen Schluessel, den STRINGS nicht kennt", () => {
    const src = readFileSync(QUELLE, "utf8");
    const en = STRINGS.en as Record<string, string>;
    const fehlend = [...src.matchAll(/appS\["([^"]+)"\]/g)]
      .map((m) => m[1])
      .filter((k) => en[k] === undefined);
    expect(
      [...new Set(fehlend)],
      "diese Schluessel stehen in EXTRA, nicht in STRINGS — ueber appS gelesen ergeben sie einen leeren Text",
    ).toEqual([]);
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
