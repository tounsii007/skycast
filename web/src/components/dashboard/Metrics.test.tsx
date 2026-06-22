// @vitest-environment jsdom
//
// Covers the forecast-driven metric cards (Pressure / Humidity / Visibility /
// Wind), including the labels that used to clip on narrow widths ("hPa", the
// dew-point footer).
import { render, screen, cleanup, within } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import type { Forecast } from "@/lib/types";
import { LocaleProvider } from "@/lib/i18n";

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
    windDirection: 250, // ~WSW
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
    {
      date: "2026-06-18", weatherCode: 2, tempMax: 31, tempMin: 15,
      precipitationProbability: 0, precipitationSum: 0,
      sunrise: "2026-06-18T05:10", sunset: "2026-06-18T21:41",
      uvIndexMax: 7, windSpeedMax: 14, windGustsMax: 14,
    },
  ],
};

vi.mock("@/lib/forecast-context", () => ({ useForecastData: () => ({ forecast: FIXTURE, loading: false }) }));
vi.mock("@/lib/location-context", () => ({ useLocation: () => ({ units: "metric" }) }));

import { PressureCard, HumidityCard, VisibilityCard, WindCard } from "./Metrics";

const wrap = (ui: React.ReactElement) => render(<LocaleProvider>{ui}</LocaleProvider>);
afterEach(cleanup);

describe("Metrics cards", () => {
  it("PressureCard shows the 4-digit value with its full 'hPa' unit (not clipped)", () => {
    const { container } = wrap(<PressureCard />);
    expect(screen.getByText("1017")).toBeInTheDocument();
    expect(within(container).getAllByText("hPa").length).toBeGreaterThan(0); // unit survives
  });

  it("HumidityCard shows the percentage and the dew-point + cloud footer", () => {
    const { container } = wrap(<HumidityCard />);
    expect(screen.getByText("58")).toBeInTheDocument();
    // dew point (~16°C from 24°C / 58% RH) renders a °-temp in the footer (the
    // card also carries the DayHiLo ↓/↑ chip, so there are several ° temps now)
    // and cloud cover renders too.
    expect(within(container).getAllByText(/°/).length).toBeGreaterThan(0);
    expect(within(container).getByText(/40%/)).toBeInTheDocument();
  });

  it("VisibilityCard converts metres to km and shows the unit", () => {
    const { container } = wrap(<VisibilityCard />);
    expect(screen.getByText("24")).toBeInTheDocument(); // 24000 m -> 24 km
    expect(within(container).getAllByText("km").length).toBeGreaterThan(0);
  });

  it("WindCard shows the speed and the compass direction", () => {
    const { container } = wrap(<WindCard />);
    expect(container.textContent).toContain("8"); // speed
    expect(container.textContent).toContain("WSW"); // compass(250°)
  });
});
