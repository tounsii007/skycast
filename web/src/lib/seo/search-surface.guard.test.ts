// WAECHTER: keine URL mit `noindex` steht in einer Sitemap — und das Verzeichnis bleibt klein.
//
// Das ist die harte Regel aus der Vorgabe vom 19.09.2026, als Pruefung statt als Vorsatz. Sie
// laeuft ueber den ECHTEN Kategoriebau, nicht ueber eine nachgebaute Liste: eine Zusicherung,
// die ihre eigene Eingabe erfindet, prueft die Erzeugung nicht.
//
// Was sie NICHT kann, und das steht auch in sitemap-gate.ts: die zweite Haelfte der
// Indexierbarkeit haengt an Daten, die erst der Abruf kennt (hat diese Stadt heute eine
// Klimaprojektion?). Diese Datei prueft die Haelfte, die am PFAD entscheidbar ist. Die andere
// wird gemessen — `node scripts/audit-sitemap-targets.mjs`.
import { describe, it, expect } from "vitest";
import { CITY_SITEMAP_CAP, isNoindexPath, isIndexablePath } from "./search-surface";
import { isRetiredPath } from "./retired-views";

describe("isNoindexPath — die eine Quelle fuer robots und Sitemap", () => {
  it("erkennt die Familien im Ruhestand, mit und ohne Sprachpraefix", () => {
    for (const p of [
      "/wind-energy/germany/berlin",
      "/mountain-weather/austria/innsbruck",
      "/outdoor-weather/china/shanghai",
      "/faq/china/shanghai",
      "/weather-history/china/shanghai",
      "/long-range-forecast/china/shanghai",
    ]) {
      expect(isNoindexPath(p), p).toBe(true);
      expect(isNoindexPath(`/de${p}`), `/de${p}`).toBe(true);
      expect(isIndexablePath(p), p).toBe(false);
    }
  });

  it("erkennt die Klimawandel-Unterseiten, laesst /climate/<ort> aber stehen", () => {
    for (const sub of ["future", "temperature-change", "rainfall-change", "heat-risk"]) {
      expect(isNoindexPath(`/climate/shanghai/${sub}`), sub).toBe(true);
      expect(isNoindexPath(`/ja/climate/shanghai/${sub}`), `ja ${sub}`).toBe(true);
    }
    // Die Seite, auf der die Suche ankommt, bleibt.
    expect(isNoindexPath("/climate/shanghai")).toBe(false);
    expect(isNoindexPath("/de/climate/shanghai")).toBe(false);
  });

  it("laesst die gewoehnlichen Seiten in Ruhe", () => {
    for (const p of [
      "/weather/germany/berlin",
      "/de/weather/germany/berlin",
      "/uv-index/china/shanghai",
      "/air-quality/china/shanghai",
      "/country/germany",
      "/beach-weather/tavira",
      "/",
    ]) {
      expect(isNoindexPath(p), p).toBe(false);
    }
  });

  it("verwechselt einen Sprachcode nicht mit einem Wegsegment", () => {
    // „faq" ist jetzt ein Ruhestandssegment UND sieht aus wie ein dreibuchstabiger Sprachcode.
    // Ohne die Laengenpruefung im Praefix-Schnitt waere /faq/china/shanghai als Sprache „faq"
    // gelesen worden und haette „china" als erstes Segment bekommen.
    expect(isNoindexPath("/faq/china/shanghai")).toBe(true);
    expect(isNoindexPath("/nb/weather/norway/oslo")).toBe(false);
  });

  it("stimmt mit retired-views ueberein, wo dieses zustaendig ist", () => {
    for (const p of ["/wind-energy/x/y", "/faq/x/y", "/weather/germany/berlin"]) {
      if (isRetiredPath(p)) expect(isNoindexPath(p), p).toBe(true);
    }
  });
});

describe("die Deckel", () => {
  it("bleiben, wo die Vorgabe sie gesetzt hat", () => {
    expect(CITY_SITEMAP_CAP).toBeLessThanOrEqual(25_000);
  });
});
