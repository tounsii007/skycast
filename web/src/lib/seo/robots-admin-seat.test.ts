import { describe, it, expect } from "vitest";
import { cityDataRobots, cityIndexRobots, primaryCityRobots } from "./robots";

// An administrative seat is notable by status, not by size. GeoNames records NO population for
// 12,048 of them, so a size-driven gate hid every district capital from search even though its
// page carries the same full forecast as any other city.
//
// Order matters here, and getting it wrong is silent: the value score is driven by population, so
// a seat with population 0 lands in its lowest tier and gets dropped BEFORE any later check can
// rescue it. That is exactly what happened on the first attempt — the pages stayed noindex and
// nothing failed. These tests pin the order.
//
// SEIT 07.09.2026 IST DIE AUSNAHME ENGER, und dieser Test haelt jetzt ihre GRENZE fest statt nur
// ihre Existenz. Sie gilt fuer die ERSTE Seite eines Ortes und fuer keine weitere. Gemessen an
// einem Kreissitz im Jemen ohne Einwohnerzahl:
//
//   /weather/yemen/ar-ramadi         1.155 Woerter   <- die Ausnahme ist hier richtig
//   /rain-nowcast/yemen/ar-ramadi      410 Woerter   <- 58 % davon wortgleich mit jedem Ort
//   /uv-index/yemen/ar-ramadi          653 Woerter
//   /solar-weather/yemen/ar-ramadi     752 Woerter
//
// Eine Kreisstadt verdient ihre Wetterseite. Sie verdient nicht neun weitere, zur Haelfte
// wortgleiche Ansichten desselben Ortes — das multipliziert genau das, was Google
// "minderwertige Inhalte" nennt. Die Sitemap folgte der Regel schon (v1.25.54-57); das Seiten-Tor
// zog erst hier nach, weshalb die Seiten indexierbar blieben, nur unbeworben.

const seat = { pop: 0, shadowed: false, slug: "ash-shihr", featureCode: "PPLA2" };

describe("administrative seats survive the value gate — auf ihrer EIGENEN Seite", () => {
  it("die Hauptseite eines Sitzes ohne jede Einwohnerzahl bleibt indexierbar", () => {
    expect(primaryCityRobots(seat, true)).toBeUndefined(); // undefined = indexable
  });

  it("und zwar in jedem Sitz-Rang", () => {
    for (const code of ["PPLC", "PPLA", "PPLA2", "PPLA3", "PPLG"]) {
      expect(primaryCityRobots({ ...seat, featureCode: code }, true), code).toBeUndefined();
    }
  });

  /**
   * DER FALL, DER DIE LISTE ERWEITERT HAT (27.09.2026, live gemessen).
   *
   * Montserrat hatte genau EINE indexierbare Ortsseite, und das war die falsche:
   *
   *   /weather/montserrat/plymouth   PPLC, 0 Einwohner    indexierbar
   *   /weather/montserrat/brades     PPLG, 1.000 Einw.    noindex, follow
   *
   * Plymouth liegt seit dem Ausbruch von 1997 unter Vulkanasche und ist Sperrgebiet; indexierbar
   * war es allein deshalb, weil GeoNames es weiter als PPLC fuehrt. Brades ist der Ort, in dem
   * die Menschen leben und die Regierung sitzt — und PPLG stand nicht in der Liste.
   *
   * Der Test nennt beide Zeilen, weil der Befund nicht "PPLG fehlt" war, sondern "die Insel
   * bewirbt eine Ruine und verbirgt ihre Hauptstadt". Faellt PPLG wieder heraus, kehrt genau das
   * zurueck, und die Zahl daneben (1.000) sagt, warum keine Einwohnerschwelle es auffangen kann.
   */
  it("Montserrat: der Regierungssitz ist indexierbar, nicht nur die Ruine daneben", () => {
    const brades = { pop: 1_000, shadowed: false, slug: "brades", featureCode: "PPLG" };
    const plymouth = { pop: 0, shadowed: false, slug: "plymouth", featureCode: "PPLC" };
    expect(primaryCityRobots(brades, true), "Brades").toBeUndefined();
    expect(primaryCityRobots(plymouth, true), "Plymouth").toBeUndefined();
  });

  /** Lobamba (4.557) ist Eswatinis Parlaments- und Koenigssitz — derselbe Rang, dieselbe Regel. */
  it("Eswatini: auch ein Regierungssitz neben der Hauptstadt zaehlt", () => {
    expect(primaryCityRobots({ pop: 4_557, shadowed: false, slug: "lobamba", featureCode: "PPLG" }, true))
      .toBeUndefined();
  });

  /**
   * DIE GRENZE DER ERWEITERUNG. PPLG hebt den Ort nur auf SEINER EIGENEN Seite ueber die
   * Schwelle — die Sekundaer-Vertikalen bekommen die Ausnahme nach wie vor nicht (siehe oben:
   * seatExemption gilt allein fuer primaryCityRobots). Ein Regierungssitz von 1.000 Einwohnern
   * darf keine neun halb wortgleichen Zweitansichten in den Index tragen.
   */
  it("aber PPLG erbt die Ausnahme nicht auf die Zweitansichten", () => {
    const brades = { pop: 1_000, shadowed: false, slug: "brades", featureCode: "PPLG" };
    expect(cityDataRobots(brades, true)).toEqual({ index: false, follow: true });
    expect(cityIndexRobots(brades)).toEqual({ index: false, follow: true });
  });

  it("die Datenschranke gilt weiter — ein Sitz ohne Vorhersage bleibt draussen", () => {
    expect(primaryCityRobots(seat, false)).toEqual({ index: false, follow: true });
    expect(primaryCityRobots(seat, true)).toBeUndefined();
  });
});

describe("…aber NICHT auf den Sekundaer-Vertikalen", () => {
  it("cityIndexRobots gewaehrt die Ausnahme nur, wenn sie ausdruecklich verlangt wird", () => {
    expect(cityIndexRobots(seat), "Vorgabe muss die ENGE Regel sein")
      .toEqual({ index: false, follow: true });
    expect(cityIndexRobots(seat, undefined, true), "ausdruecklich verlangt -> indexierbar")
      .toBeUndefined();
  });

  it("cityDataRobots — das Tor jeder Vertikale — laesst einen Sitz ohne Einwohner nicht durch", () => {
    // Genau die Seiten aus der Messung oben: rain-nowcast, uv-index, solar-weather und die
    // uebrigen sechs rufen alle hierher.
    expect(cityDataRobots(seat, true)).toEqual({ index: false, follow: true });
  });

  it("ein Sitz MIT genug Einwohnern behaelt seine Vertikalen — es ist kein Sitz-Verbot", () => {
    // Die Ausnahme faellt weg, der Einwohner-Boden bleibt. Eine Provinzhauptstadt mit einer
    // echten Einwohnerzahl ueber 50.000 verliert nichts.
    expect(cityDataRobots({ ...seat, pop: 250_000 }, true)).toBeUndefined();
  });
});

describe("die uebrigen Regeln bleiben, wie sie waren", () => {
  it("ein gewoehnlicher Ort ohne Einwohnerzahl faellt weiterhin durch", () => {
    expect(cityIndexRobots({ ...seat, featureCode: "PPL" })).toEqual({ index: false, follow: true });
    expect(cityIndexRobots({ ...seat, featureCode: undefined })).toEqual({ index: false, follow: true });
  });

  it("die Schattenregel schlaegt die Ausnahme, auch auf der Hauptseite", () => {
    expect(cityIndexRobots({ ...seat, shadowed: true }, undefined, true)).toEqual({ index: false, follow: true });
    expect(primaryCityRobots({ ...seat, shadowed: true }, true)).toEqual({ index: false, follow: true });
  });

  it("eine normale Stadt bleibt unberuehrt", () => {
    expect(cityIndexRobots({ pop: 500_000, shadowed: false, slug: "berlin" })).toBeUndefined();
    expect(cityIndexRobots({ pop: 5, shadowed: false, slug: "hamlet" })).toEqual({ index: false, follow: true });
  });
});
