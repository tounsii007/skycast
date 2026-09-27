// @vitest-environment jsdom
//
// Die beiden Karten unter der Tagesliste. Festgehalten wird, was sie ZEIGEN und wann sie
// ueberhaupt da sind:
//
//   • Die Niederschlagskarte ist eine Nachricht, kein Dauerzustand. Sie erscheint erst ueber
//     75 % Spitzenwahrscheinlichkeit; darunter gibt es sie nicht — und auch kein Skelett, das
//     ihren Platz freihaelt.
//   • Die Temperaturkarte zeigt die 48 Stunden als Kurve. Die Bedingung dafuer steht unten:
//     ihre Aussage muss OHNE Handlung lesbar sein — konkrete Grade als Text, nicht nur Farbe.
import { render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import type { Forecast } from "@/lib/types";
import { LocaleProvider } from "@/lib/i18n";

const stunde = (i: number, pop: number): Forecast["hourly"][number] => ({
  // 12:00 Ortszeit plus i Stunden, ueber den Tagesrand hinaus fortgezaehlt.
  time: `2026-06-18T${String(12 + i).padStart(2, "0")}:00`,
  temperature: 20 + (i % 5),
  weatherCode: 61,
  precipitationProbability: pop,
  isDay: true,
  windSpeed: 9,
  windDirection: 250,
  apparentTemperature: 20,
  windGusts: 14,
  humidity: 70,
  precipitation: 0,
  uvIndex: 3,
  cloudCover: 80,
});

/** Ein Vorhersage-Objekt, dessen Regenwahrscheinlichkeit bei `spitze` gipfelt. */
const fixture = (spitze: number): Forecast => ({
  latitude: 50.8,
  longitude: 8.77,
  timezone: "Europe/Berlin",
  current: {
    time: "2026-06-18T12:00",
    temperature: 21,
    apparentTemperature: 21,
    weatherCode: 61,
    isDay: true,
    windSpeed: 9,
    windDirection: 250,
    windGusts: 14,
    humidity: 70,
    pressure: 1012,
    precipitation: 0.2,
    cloudCover: 80,
    uvIndex: 3,
    visibility: 12000,
  },
  // Elf Stunden ab 12:00 — genug fuer alle drei Tagesabschnitte (Nachmittag und Abend
  // fallen hinein, der Vormittag bleibt leer und muss "—" zeigen).
  hourly: [stunde(0, 10), stunde(1, spitze), ...Array.from({ length: 9 }, (_, i) => stunde(i + 2, 10))],
  daily: [],
});

let forecastState: { forecast: Forecast | null; loading: boolean } = { forecast: fixture(55), loading: false };
vi.mock("@/lib/forecast-context", () => ({ useForecastData: () => forecastState }));
vi.mock("@/lib/location-context", () => ({ useLocation: () => ({ units: "metric" }) }));

import { NextHoursPrecipCard, NextHoursTempCard } from "./NextHours";

const zeigeRegen = () => render(<LocaleProvider><NextHoursPrecipCard /></LocaleProvider>);

afterEach(() => {
  cleanup();
  forecastState = { forecast: fixture(55), loading: false };
});

describe("NextHoursPrecipCard", () => {
  it("bleibt weg, solange Regen nur moeglich ist", () => {
    // 55 % ist der Alltag: eine Zahl, die niemanden zu etwas bewegt, fuer eine ganze Kachel.
    const { container } = zeigeRegen();
    expect(container).toBeEmptyDOMElement();
  });

  it("erscheint, sobald Regen wahrscheinlich ist", () => {
    forecastState = { forecast: fixture(85), loading: false };
    zeigeRegen();
    expect(screen.getByText("85")).toBeInTheDocument();
    expect(screen.getByText(/rain chance/i)).toBeInTheDocument();
  });

  it("nimmt die Kante genau: 75 ist nicht ueber 75", () => {
    // "ueber 75 %" heisst ueber 75. Genau auf der Kante bleibt die Karte weg — sonst haengt
    // an einem `>=` gegen ein `>` still eine Karte mehr auf jeder Uebersicht.
    forecastState = { forecast: fixture(75), loading: false };
    expect(zeigeRegen().container).toBeEmptyDOMElement();
    cleanup();
    forecastState = { forecast: fixture(76), loading: false };
    expect(zeigeRegen().container).not.toBeEmptyDOMElement();
  });

  it("prueft die Zahl, die sie ANZEIGT — nicht die dahinter", () => {
    // 75,4 % zeigte gerundet "75 %" ueber einer Karte, die es laut Regel nicht geben darf.
    forecastState = { forecast: fixture(75.4), loading: false };
    expect(zeigeRegen().container).toBeEmptyDOMElement();
  });

  it("haelt keinen Platz frei, solange die Daten fehlen", () => {
    // Ein Skelett wuerde 132 px fuer eine Karte reservieren, die an den meisten Tagen gar
    // nicht kommt — und beim Eintreffen der Daten jedes Mal wieder zusammenfallen.
    forecastState = { forecast: null, loading: true };
    expect(zeigeRegen().container).toBeEmptyDOMElement();
  });
});

describe("NextHoursTempCard", () => {
  /**
   * WAS HIER FESTGEHALTEN WIRD — und was sich gegenueber v1.35.46 geaendert hat.
   *
   * An dieser Stelle stand: "Das Farbband kommt nicht zurueck." Der Grund war richtig —
   * 48 eingefaerbte Zellen ohne Zahlen konnte niemand lesen, und abtasten musste man sie
   * dafuer auch noch. Zurueck blieben aber drei Kaesten unter einer Ueberschrift, die
   * "Temperatur der naechsten 48 Stunden" heisst: eine Karte ohne ihren Gegenstand.
   *
   * Die Karte zeigt jetzt wieder eine Zeichnung — aber der Einwand von damals ist die
   * Bedingung, unter der sie das darf, und genau das prueft dieser Test: OHNE eine einzige
   * Handlung muessen konkrete Grade dastehen. Zeigen, Wischen, Antippen darf nie noetig
   * sein, um die Karte zu verstehen.
   */
  it("nennt konkrete Grade ohne jede Handlung", () => {
    render(<LocaleProvider><NextHoursTempCard /></LocaleProvider>);
    expect(screen.getByText(/Low/)).toBeInTheDocument();
    expect(screen.getByText(/High/)).toBeInTheDocument();
    // Die Fixture laeuft von 20 bis 24 Grad. Beide Enden stehen als Text da: einmal in der
    // Lesezeile ueber der Kurve, einmal am Punkt in der Kurve — also je zweimal.
    expect(screen.getAllByText(/^24°$/).length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText(/^20°$/).length).toBeGreaterThanOrEqual(2);
  });

  it("gibt die Stundenreihe auch als Tabelle aus", () => {
    // Die Kurve ist ein Bild, und ein Bild kann man nicht durchblaettern. Fuer
    // Vorleseprogramme liegt dieselbe Reihe als sr-only-Tabelle darunter — eine Zeile je
    // Stunde, die die Karte zeigt.
    const { container } = render(<LocaleProvider><NextHoursTempCard /></LocaleProvider>);
    const zeilen = container.querySelectorAll("table tbody tr");
    expect(zeilen.length).toBe(11);
  });

  it("die Zeichnung traegt eine Beschreibung, keine blosse Rolle", () => {
    // Ein <svg role="img"> ohne aria-label ist fuer ein Vorleseprogramm ein stummes Bild.
    const { container } = render(<LocaleProvider><NextHoursTempCard /></LocaleProvider>);
    const svg = container.querySelector("svg[role='img']");
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute("aria-label")).toMatch(/Low|High/);
  });
});
