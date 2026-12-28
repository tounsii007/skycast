import { describe, it, expect } from "vitest";
import { localizedCity, localizedCountry, localizedRegion } from "./place-i18n";
import {
  localizedCity as clientCity,
  localizedCountry as clientCountry,
  localizedRegion as clientRegion,
  installPlaceNames,
} from "./place-i18n-client";
import { placeNamesSlice } from "./place-i18n";

// DIE NAMEN, DIE AM 12.10.2026 WIRKLICH AUSGELIEFERT WAREN — abgelesen aus dem HTML der
// Produktion (v1.41.21), nicht aus dem Code.
//
// WARUM ALS TEST UND NICHT ALS EINMALIGE PRUEFUNG. An diesem Tag ist `place-i18n` geteilt worden:
// der tabellenfreie Teil nach `place-i18n-pure`, eine nach Sprache geschnittene Scheibe fuer den
// Browser (`place-i18n-client`). Anlass war Befund B2 aus docs/pagespeed-plan-2026-10-12.md — die
// Exonymtabellen lagen als 396 KB brotli / 1.269 KB roh im geteilten Client-Chunk JEDER Seite.
// `localizedCity` speist H1, `<title>`, Brotkrume-JSON-LD und `WebPage.name`; ein Umbau daran
// kann nur eines wirklich kaputt machen, und das ist der ausgelieferte Name selbst. Also wird er
// festgenagelt, gegen die Quelle, die zaehlt: die laufende Seite.
//
// Die Werte sind je Ort aus H1, Titel, Brotkrume UND `City.name`/`WebPage.name` gegengelesen —
// alle vier trugen denselben Namen.
//
//   /zh/weather/china/shanghai   H1 上海（中国）天气           Brotkrume 首页 / 中国 / 上海
//   /ja/weather/japan/kochi      H1 高知の天気                 Brotkrume ホーム / 日本 / 高知
//   /ru/weather/russia/moscow    H1 Погода в городе Москва…   Brotkrume Главная / Россия / Москва
//   /ar/weather/egypt/cairo      H1 الطقس في القاهرة، مصر      Brotkrume الرئيسية / مصر / القاهرة
//   /el/weather/greece/patra     H1 Καιρός: Πάτρα, Ελλάδα      Brotkrume Αρχική / Ελλάδα / Δυτική Ελλάδα / Πάτρα
//
// Kōchi ist bewusst dabei: es ist der Ort, an dem `EXONYM_CC` ueberhaupt entstanden ist
// (`/ja/weather/japan/kochi` druckte „Kochi" mitten im japanischen Satz, weil CITY_LOOKUP die
// indische Stadt Cochin unter demselben Schluessel fuehrt). Πάτρα steht fuer die griechische
// Kampagne samt ihrer Regionszeile, Москва fuer den russischen Fall mit Kasus.

/** Ort, Land, Sprache, erwarteter Stadtname, erwarteter Landesname. */
const AUSGELIEFERT: Array<[string, string, string, string, string]> = [
  ["Shanghai", "CN", "zh", "上海", "中国"],
  ["Kochi", "JP", "ja", "高知", "日本"],
  ["Moscow", "RU", "ru", "Москва", "Россия"],
  ["Cairo", "EG", "ar", "القاهرة", "مصر"],
  ["Patra", "GR", "el", "Πάτρα", "Ελλάδα"],
];

describe("die ausgelieferten Ortsnamen stehen fest (Produktion v1.41.21)", () => {
  for (const [name, cc, lang, stadt, land] of AUSGELIEFERT) {
    it(`${lang}: ${name} -> ${stadt}, ${land} (Server)`, () => {
      expect(localizedCity(name, lang, cc)).toBe(stadt);
      expect(localizedCountry(cc, lang, name)).toBe(land);
    });

    it(`${lang}: ${name} -> ${stadt} (Client-Scheibe, gleiche Antwort)`, () => {
      // Der Browser rendert diese Namen nur in der Shell (gespeicherter Ort, Verlauf, Suche) —
      // H1/Titel/JSON-LD kommen vom Server. Abweichen darf er trotzdem nicht: ein Besucher, der
      // denselben Ort gespeichert hat, muss ihn gleich geschrieben sehen.
      installPlaceNames(placeNamesSlice(lang));
      expect(clientCity(name, lang, cc)).toBe(stadt);
      expect(clientCountry(cc, lang, name)).toBe(land);
    });
  }

  it("el: die Region von Πάτρα heisst Δυτική Ελλάδα", () => {
    // Die Brotkrume dieser Seite ist vierstufig und traegt die Region — der einzige der fuenf
    // Orte, bei dem `localizedRegion` ueberhaupt in der ausgelieferten Brotkrume steht.
    expect(localizedRegion("West Greece", "el", "GR")).toBe("Δυτική Ελλάδα");
    installPlaceNames(placeNamesSlice("el"));
    expect(clientRegion("West Greece", "el", "GR")).toBe("Δυτική Ελλάδα");
  });

  it("ja: Kōchi bleibt die japanische Stadt und wird NICHT Cochin", () => {
    // Der Fall, fuer den `EXONYM_CC` gebaut wurde. Beide Schreibungen, beide Wege.
    for (const schreibweise of ["Kochi", "Kōchi"]) {
      expect(localizedCity(schreibweise, "ja", "JP")).toBe("高知");
      expect(localizedCity(schreibweise, "zh", "JP")).toBe("高知");
    }
    // Und die INDISCHE Stadt behaelt ihren eigenen Namen.
    expect(localizedCity("Kochi", "zh", "IN")).not.toBe("高知");
  });
});
