import { describe, it, expect } from "vitest";
import {
  localizedCity as serverCity,
  localizedRegion as serverRegion,
  placeNamesSlice,
  CLIENT_SLICE_LANGS,
} from "./place-i18n";
import {
  localizedCity as clientCity,
  localizedRegion as clientRegion,
  installPlaceNames,
} from "./place-i18n-client";

// DER TEIL, DER SCHIEFGEHEN KANN.
//
// `localizedCity` speist H1, Brotkrume, JSON-LD und Titel. Seit dem 12.10.2026 gibt es dafuer
// ZWEI Wege: den Server auf den vollen Tabellen (1,64 MB Quelltext) und den Browser auf einer
// nach Sprache geschnittenen Scheibe. Zwei Wege zu einer Antwort, die Google liest, sind genau
// die Falle, die ein gruener Test nicht sieht — es sei denn, er vergleicht sie.
//
// Dieser Test vergleicht sie, und zwar nicht an Beispielen, sondern am GANZEN Schluesselsatz der
// Scheibe mal allen ausgelieferten Sprachen.
//
// DAS LAENDERGATE WIRD GETRENNT GEPRUEFT, und nur dort, wo es etwas tun kann: `appliesIn` und
// `faltungVerlaesstDasSprachgebiet` sind die zwei Schranken, die vom Land des AUFRUFERS
// abhaengen und die die Scheibe deshalb nicht vorberechnen kann. Betroffen ist genau die Zeile,
// die `home` oder `langs` traegt — ein Schluessel ohne diese Metadaten antwortet fuer jedes Land
// gleich. Alles mal 11 Laender zu pruefen waere 4,8 Mio. Aufrufe und liefe in den Zeitdeckel
// (siehe [[strukturelle-sonde-stirbt-am-zeitdeckel]]: gruen hiesse dann Laufzeit, nicht Befund).

/** Die Laender, gegen die jede Zeile MIT Metadaten zusaetzlich geprueft wird. */
const CC_PROBEN = [undefined, "DE", "JP", "GR", "RU", "IT", "IR", "GB", "US", "CN", "EG"] as const;

function hatMetadaten(row: unknown): boolean {
  return Array.isArray(row);
}

describe("die Client-Scheibe antwortet wie der Server", () => {
  it("prueft ueberhaupt etwas", () => {
    // Eine stille Null machte jede Behauptung darunter gegenstandslos.
    expect(CLIENT_SLICE_LANGS.length).toBeGreaterThan(10);
    const probe = placeNamesSlice("ja");
    expect(Object.keys(probe.city).length).toBeGreaterThan(1000);
    expect(Object.keys(probe.region).length).toBeGreaterThan(100);
    expect(Object.values(probe.city).some(hatMetadaten)).toBe(true);
  });

  for (const lang of CLIENT_SLICE_LANGS) {
    it(`${lang}: jeder Stadtschluessel der Scheibe`, () => {
      const slice = placeNamesSlice(lang);
      installPlaceNames(slice);
      const abweichungen: string[] = [];
      for (const [key, row] of Object.entries(slice.city)) {
        const proben = hatMetadaten(row) ? CC_PROBEN : ([undefined] as const);
        for (const cc of proben) {
          const s = serverCity(key, lang, cc);
          const c = clientCity(key, lang, cc);
          if (s !== c) {
            abweichungen.push(`${key} cc=${cc ?? "-"}: Server "${s}" / Client "${c}"`);
          }
        }
        if (abweichungen.length > 5) break;
      }
      expect(abweichungen).toEqual([]);
    });

    it(`${lang}: jeder Regionsschluessel der Scheibe`, () => {
      const slice = placeNamesSlice(lang);
      installPlaceNames(slice);
      const abweichungen: string[] = [];
      for (const key of Object.keys(slice.region)) {
        const s = serverRegion(key, lang);
        const c = clientRegion(key, lang);
        if (s !== c) abweichungen.push(`${key}: Server "${s}" / Client "${c}"`);
        if (abweichungen.length > 5) break;
      }
      expect(abweichungen).toEqual([]);
    });
  }

  // Die Namen, die die Shell wirklich in die Hand bekommt, kommen aus dem Ortsspeicher und sind
  // lateinisch. Diese Stichprobe prueft genau diesen Weg — einschliesslich der Faelle, auf die
  // die Befunde in `place-i18n` namentlich zeigen.
  const KORPUS: Array<[string, string | undefined]> = [
    ["Frankfurt am Main", "DE"],
    ["Frankfurt (Oder)", "DE"],
    ["Marburg an der Lahn", "DE"],
    ["Halle (Saale)", "DE"],
    ["Koln", "DE"],
    ["Köln", "DE"],
    ["Kochi", "JP"],
    ["Kōchi", "JP"],
    ["Kochi", "IN"],
    ["Marino", "IT"],
    ["Mar'ino", "RU"],
    ["Ardabil", "IR"],
    ["Ardabīl", "IR"],
    ["Beja", "PT"],
    ["Béja", "TN"],
    ["Sale", "GB"],
    ["Salé", "MA"],
    ["Athens", "GR"],
    ["Athens", "US"],
    ["Patra", "GR"],
    ["Tripoli", "LY"],
    ["Tripoli", "LB"],
    ["Shijiazhuang", "CN"],
    ["Shenzhen", "CN"],
    ["Moscow", "RU"],
    ["Tolyatti", "RU"],
    ["Zakopane", "PL"],
    ["Geneva", "CH"],
    ["Sion", "CH"],
    ["Crete", undefined],
    ["Cyprus (Ayia Napa)", "CY"],
    ["Ama", "PG"],
    ["Rim", "HR"],
  ];

  for (const lang of CLIENT_SLICE_LANGS) {
    it(`${lang}: der Stichprobenkorpus, Name wie aus dem Ortsspeicher`, () => {
      installPlaceNames(placeNamesSlice(lang));
      for (const [name, cc] of KORPUS) {
        expect(clientCity(name, lang, cc), `${name} / ${cc ?? "-"} / ${lang}`).toBe(
          serverCity(name, lang, cc),
        );
      }
    });
  }
});
