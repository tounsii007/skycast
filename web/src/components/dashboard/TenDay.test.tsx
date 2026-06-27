// @vitest-environment jsdom
//
// Renders the 15-day forecast list and pins the behaviour that matters: every
// daily row carries a temperature range, the precip-probability cell is ALWAYS
// present (dry days show "0%" rather than an empty cell), and a row expands to
// reveal the sunrise/sunset/daylight detail.
import { render, screen, cleanup, within, fireEvent } from "@testing-library/react";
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
  daily: [
    day({ date: "2026-06-18", precipitationProbability: 0, tempMax: 31, tempMin: 15 }), // today, dry
    day({ date: "2026-06-19", precipitationProbability: 53, tempMax: 35, tempMin: 17, precipitationSum: 4.2 }),
    day({ date: "2026-06-20", precipitationProbability: 0, tempMax: 30, tempMin: 18 }), // dry again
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
  it("renders a row per day with its high/low temperatures", () => {
    renderCard();
    expect(screen.getByText("31°")).toBeInTheDocument();
    expect(screen.getByText("15°")).toBeInTheDocument();
    // 35° is a hot high — the hot-temp alarm renders it in more than one element
    // (e.g. the value + its blinking accent), so assert presence via getAllByText.
    expect(screen.getAllByText("35°").length).toBeGreaterThan(0);
  });

  it("always shows the precip probability — dry days read '0%', not an empty cell", () => {
    renderCard();
    // The two dry days both surface 0%, and the wet day surfaces 53%.
    expect(screen.getAllByText("0%").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText("53%")).toBeInTheDocument();
  });

  it("expands a row to reveal the daylight-length detail", () => {
    renderCard();
    // The daylight span (16h 31m) is a duration — timezone-independent — and only
    // exists in the expanded detail, so it cleanly proves the row expands.
    expect(screen.queryByText(/16h/)).not.toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button")[0]); // expand today
    expect(screen.getByText(/16h/)).toBeInTheDocument();
  });

  it("falls back to a skeleton while loading", () => {
    forecastState = { forecast: null, loading: true };
    renderCard();
    expect(screen.queryByText("53%")).not.toBeInTheDocument();
  });
});
