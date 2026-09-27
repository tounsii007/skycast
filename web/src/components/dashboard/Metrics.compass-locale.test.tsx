// @vitest-environment jsdom
//
// Der gemeldete Fehler, am gerenderten DOM festgenagelt statt an der Funktion.
//
// Gemessen am 27.09.2026 auf /de/weather/germany/berlin: die Wind-Kachel zeigte „Wind 12 km/h ESE".
// Richtig ist im Deutschen „OSO" — Deutsch schreibt O für Ost. Die Ursache lag nicht in der
// Komponente, sondern darin, dass COMPASS_BY_LANG in lib/units nur fünf Sprachen kannte und
// `de` über compassRose() auf die ENGLISCHE Rose fiel.
//
// Dieser Test geht absichtlich durch die ganze Kette — LocaleProvider (der seine Sprache aus dem
// Pfad zieht), useLocale, `tag`, compass() — und nicht direkt an compass(). Ein Unit-Test auf
// compass() wäre grün geblieben, während die Komponente ihrer eigenen Rose nie begegnet.
//
// Die Peilung ist mit Bedacht 112,5°: die OSTHÄLFTE. Deutsch und Englisch haben dieselbe
// Westhälfte (S, SSW, SW, WSW, W, WNW, NW, NNW), ein Test bei 250° (WSW) wäre in beiden Sprachen
// identisch und hätte NICHTS bewiesen.
import { render, cleanup, within } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import type { Forecast } from "@/lib/types";
import { LocaleProvider } from "@/lib/i18n";

const mockPathname = vi.fn(() => "/");
vi.mock("next/navigation", () => ({ usePathname: () => mockPathname() }));

const FIXTURE: Forecast = {
  latitude: 52.52,
  longitude: 13.4,
  timezone: "Europe/Berlin",
  current: {
    time: "2026-09-27T12:00",
    temperature: 17,
    apparentTemperature: 17,
    weatherCode: 2,
    isDay: true,
    windSpeed: 12,
    windDirection: 112.5, // ESE englisch → OSO deutsch. Osthälfte, also aussagekräftig.
    windGusts: 20,
    humidity: 62,
    pressure: 1014,
    precipitation: 0,
    cloudCover: 40,
    uvIndex: 3,
    visibility: 20000,
  },
  hourly: [],
  daily: [
    {
      date: "2026-09-27", weatherCode: 2, tempMax: 19, tempMin: 11,
      precipitationProbability: 10, precipitationSum: 0,
      sunrise: "2026-09-27T06:00", sunset: "2026-09-27T18:00",
      uvIndexMax: 3, windSpeedMax: 20, windGustsMax: 20,
    },
  ],
};

vi.mock("@/lib/forecast-context", () => ({
  useForecastData: () => ({ forecast: FIXTURE, loading: false }),
}));
vi.mock("@/lib/location-context", () => ({ useLocation: () => ({ units: "metric" }) }));

import { WindCard } from "./Metrics";

/**
 * Zwei Handgriffe, die nötig sind und die ich beim ersten Versuch beide falsch hatte:
 *
 *  1. `LocaleProvider` seedet den Code aus `usePathname()`, ÜBERSCHREIBT ihn aber sofort in einem
 *     Layout-Effekt, der `window.location.pathname` liest — nicht den Hook. Nur den Hook zu
 *     mocken half deshalb nichts: der Effekt gewann und jsdoms Standard-URL „/" ließ
 *     `navigator.language` entscheiden, also en-US. Beides muss gesetzt werden.
 *  2. Derselbe Effekt SCHREIBT die aufgelöste Sprache nach localStorage, sobald der Pfad ein
 *     Sprachpräfix trägt. Ohne Leeren würde die Sprache des vorigen Falls in den nächsten lecken
 *     und der Test wäre von seiner eigenen Reihenfolge abhängig.
 */
const rendern = (sprachpfad: string) => {
  localStorage.clear();
  window.history.replaceState({}, "", sprachpfad);
  mockPathname.mockReturnValue(sprachpfad);
  return render(
    <LocaleProvider>
      <WindCard />
    </LocaleProvider>,
  );
};

afterEach(cleanup);

describe("Windrichtung in der gerenderten Kachel", () => {
  it("schreibt auf einer deutschen Seite OSO und nicht ESE", () => {
    const { container } = rendern("/de/weather/germany/berlin");
    expect(container.textContent).toContain("OSO");
    expect(container.textContent).not.toContain("ESE");
    // Und die Zahl steht weiter daneben — die Kachel ist nicht kaputtgegangen.
    expect(within(container).getAllByText(/12/).length).toBeGreaterThan(0);
  });

  it("schreibt auf der englischen Seite weiter ESE", () => {
    const { container } = rendern("/weather/germany/berlin");
    expect(container.textContent).toContain("ESE");
    expect(container.textContent).not.toContain("OSO");
  });

  it("nimmt für andere Sprachen deren eigene Rose — je aus der Osthälfte", () => {
    // Je eine Sprache pro Schrift, damit ein Schriftfehler in der Kette (Kodierung, Normalisierung)
    // hier auffällt und nicht erst auf der Seite.
    for (const [sprache, erwartet] of [
      ["/nl/", "OZO"], // Niederländisch: oost + zuid
      ["/sv/", "OSO"], // Schwedisch: ost
      ["/da/", "ØSØ"], // Dänisch: øst, nicht-ASCII
      ["/ro/", "ESE"], // Rumänisch: Osthälfte IST englisch, nur die Westhälfte hat V
      ["/hu/", "KDK"], // Ungarisch: kelet + dél
      ["/ru/", "ВЮВ"], // Russisch: kyrillisch
      ["/el/", "ΑΝΑ"], // Griechisch: ανατολή + νότος
      ["/tr/", "DGD"], // Türkisch: doğu + güney
      ["/ja/", "東南東"], // Japanisch
      ["/ko/", "동남동"], // Koreanisch
      ["/pl/", "ESE"], // Polnisch nutzt ausdrücklich die englische Rose
      ["/fi/", "ESE"], // Finnisch ebenso — P/I/E/L wäre ein 90°-Fehler
    ] as const) {
      cleanup();
      const { container } = rendern(`${sprache}weather/germany/berlin`);
      expect(container.textContent, `${sprache} soll ${erwartet} zeigen`).toContain(erwartet);
    }
  });
});
