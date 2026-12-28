// @vitest-environment jsdom
//
// Renders the daily forecast list and pins the behaviour that matters: it starts at
// TOMORROW (today is already answered three times above it), it shows three days and no
// more, every row carries a temperature range, the precip-probability cell is ALWAYS present
// (dry days show "0%" rather than an empty cell), and a row expands to reveal the
// sunrise/sunset/daylight detail.
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import type { Forecast } from "@/lib/types";
import { LocaleProvider } from "@/lib/i18n";

const day = (over: Partial<Forecast["daily"][number]>): Forecast["daily"][number] => ({
  date: "2026-06-18",
  weatherCode: 2,
  tempMax: 28,
  tempMin: 15,
  precipitationProbability: 0,
  precipitationSum: 0,
  sunrise: "2026-06-18T05:10",
  sunset: "2026-06-18T21:41",
  uvIndexMax: 7,
  windSpeedMax: 12, windGustsMax: 12,
  ...over,
});

const FIXTURE: Forecast = {
  latitude: 50.8,
  longitude: 8.77,
  timezone: "Europe/Berlin",
  current: {
    time: "2026-06-18T12:00",
    temperature: 24,
    apparentTemperature: 24,
    weatherCode: 2,
    isDay: true,
    windSpeed: 8,
    windDirection: 250,
    windGusts: 14,
    humidity: 58,
    pressure: 1017,
    precipitation: 0,
    cloudCover: 40,
    uvIndex: 7,
    visibility: 24000,
  },
  hourly: [],
  // Vier Tage, damit die Karte drei zeigen KANN und der erste (heute) trotzdem uebrig
  // bleibt: an seinen Werten haengt die Probe, dass er nicht mehr auftaucht.
  daily: [
    day({ date: "2026-06-18", precipitationProbability: 0, tempMax: 31, tempMin: 15 }), // heute, trocken
    day({ date: "2026-06-19", precipitationProbability: 53, tempMax: 35, tempMin: 17, precipitationSum: 4.2 }),
    day({ date: "2026-06-20", precipitationProbability: 0, tempMax: 30, tempMin: 18 }), // wieder trocken
    day({ date: "2026-06-21", precipitationProbability: 0, tempMax: 24, tempMin: 12 }),
  ],
};

let forecastState: { forecast: Forecast | null; loading: boolean } = { forecast: FIXTURE, loading: false };
vi.mock("@/lib/forecast-context", () => ({ useForecastData: () => forecastState }));
vi.mock("@/lib/location-context", () => ({ useLocation: () => ({ units: "metric" }) }));

import { TenDay } from "./TenDay";

const renderCard = () => render(<LocaleProvider><TenDay /></LocaleProvider>);

afterEach(() => {
  cleanup();
  forecastState = { forecast: FIXTURE, loading: false };
});

describe("TenDay", () => {
  it("starts at tomorrow — today is answered three times above this card", () => {
    renderCard();
    // Die drei gezeigten Tage: 19., 20., 21. Juni.
    // 35° is a hot high — the hot-temp alarm renders it in more than one element
    // (e.g. the value + its blinking accent), so assert presence via getAllByText.
    expect(screen.getAllByText("35°").length).toBeGreaterThan(0);
    expect(screen.getByText("30°")).toBeInTheDocument();
    expect(screen.getByText("24°")).toBeInTheDocument();
    // Und HEUTE nicht: 31°/15° gehoeren allein dem 18. Juni. Der Kopfbereich, "HEUTE" und
    // die Stundenprognose sagen dasselbe schon dreimal; eine vierte Zeile waere Wiederholung.
    expect(screen.queryByText("31°")).toBeNull();
    expect(screen.queryByText("15°")).toBeNull();
  });

  it("shows three days and nothing to unfold", () => {
    renderCard();
    // Genau eine aufklappbare Zeile je Tag — und KEIN "Mehr"-Knopf daneben, der die
    // restlichen dreizehn Tage nachreicht. Waere er zurueck, waeren es vier Schaltflaechen.
    expect(screen.getAllByRole("button")).toHaveLength(3);
  });

  it("names itself after what it shows, in the reader's own plural form", () => {
    const { container } = renderCard();
    // "Forecast · 3 days" — das Wort aus `nav.outlookShort`, die Zahl aus Intl. Der alte
    // Schluessel trug die 16 mitten im Satz; sie gegen eine 3 zu tauschen waere in mehreren
    // Sprachen grammatisch falsch gewesen (ru "3 дня" statt "дней", cs "3 dny" statt "dní").
    expect(container.textContent).toContain("Forecast · 3 days");
    expect(container.textContent).not.toContain("16-day");
  });

  it("always shows the precip probability — dry days read '0%', not an empty cell", () => {
    renderCard();
    // Zwei der drei gezeigten Tage sind trocken und zeigen "0 %", der dritte 53 %.
    expect(screen.getAllByText("0%").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText("53%")).toBeInTheDocument();
  });

  it("expands a row to reveal the daylight-length detail", () => {
    renderCard();
    // The daylight span (16h 31m) is a duration — timezone-independent — and only
    // exists in the expanded detail, so it cleanly proves the row expands.
    expect(screen.queryByText(/16 hr/)).not.toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button")[0]); // erste Zeile = morgen
    expect(screen.getByText(/16 hr/)).toBeInTheDocument();
  });

  it("falls back to a skeleton of the SAME height as the loaded card", () => {
    // Der Grund, warum diese Zahl hier steht und nicht nur in der Komponente: das Skelett
    // ist auf die geladene Karte geeicht, damit der Datenwechsel nichts verschiebt. Als die
    // Karte von sechzehn Tagen auf drei ging, blieb das Skelett bei 15 Zeilen stehen — die
    // Karte SCHRUMPFTE beim Laden um zwoelf Zeilen und zog jeden Nachbarn mit. Lighthouse
    // rechnete derselben Kachel einmal 0,234 von 0,24 CLS zu, nur in der anderen Richtung.
    const geladen = renderCard().container.querySelectorAll(".border-t").length;
    cleanup();
    forecastState = { forecast: null, loading: true };
    const skelett = renderCard().container.querySelectorAll(".border-t").length;
    expect(screen.queryByText("53%")).not.toBeInTheDocument();
    expect(skelett).toBe(geladen);
  });
});
