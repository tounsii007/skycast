// @vitest-environment jsdom
//
// Renders StatsChart and exercises the three tabs (temp / precip / wind) end to
// end. The P4 change moved all per-tab SVG path geometry + accessibility text
// into a useMemo keyed on (forecast.daily, units, tab) — purely an optimization
// with NO visual/semantic change. These tests pin that contract: switching tabs
// must still produce the correct <svg aria-label> trend summary and the
// visually-hidden per-day data table, proving the memoized derivation matches
// the old inline computation.
import { render, screen, cleanup, within, fireEvent } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import type { Forecast } from "@/lib/types";
import { LocaleProvider } from "@/lib/i18n";

// Three-day fixture so the geometry has multiple points (paths, thinned labels,
// min/max spreads) rather than the degenerate single-point case.
const FIXTURE: Forecast = {
  latitude: 37.77,
  longitude: -122.42,
  timezone: "Europe/Berlin",
  current: {
    time: "2026-06-04T12:00",
    temperature: 18.4,
    apparentTemperature: 17.1,
    weatherCode: 2,
    isDay: true,
    windSpeed: 14.2,
    windDirection: 250,
    windGusts: 28.6,
    humidity: 63,
    pressure: 1013.4,
    precipitation: 0,
    cloudCover: 40,
    uvIndex: 4.2,
    visibility: 24000,
  },
  hourly: [],
  daily: [
    {
      date: "2026-06-04",
      weatherCode: 2,
      tempMax: 22,
      tempMin: 12,
      precipitationProbability: 10,
      precipitationSum: 0,
      sunrise: "2026-06-04T05:48",
      sunset: "2026-06-04T20:52",
      uvIndexMax: 5,
      windSpeedMax: 30, windGustsMax: 30,
    },
    {
      date: "2026-06-05",
      weatherCode: 3,
      tempMax: 26,
      tempMin: 14,
      precipitationProbability: 40,
      precipitationSum: 1.2,
      sunrise: "2026-06-05T05:47",
      sunset: "2026-06-05T20:53",
      uvIndexMax: 6,
      windSpeedMax: 45, windGustsMax: 45,
    },
    {
      date: "2026-06-06",
      weatherCode: 61,
      tempMax: 19,
      tempMin: 11,
      precipitationProbability: 80,
      precipitationSum: 6.4,
      sunrise: "2026-06-06T05:47",
      sunset: "2026-06-06T20:54",
      uvIndexMax: 3,
      windSpeedMax: 22, windGustsMax: 22,
    },
  ],
};

// Mutable so a single test can flip to the loading / no-forecast branch.
let forecastState: { forecast: Forecast | null; loading: boolean } = {
  forecast: FIXTURE,
  loading: false,
};

vi.mock("@/lib/forecast-context", () => ({
  useForecastData: () => forecastState,
}));

// Metric units → °C / km/h, native (Western) digits in the default `en` locale.
vi.mock("@/lib/location-context", () => ({
  useLocation: () => ({ units: "metric" }),
}));

// Import AFTER the mocks so the component picks up the mocked hooks.
import { StatsChart } from "./StatsChart";

const renderChart = () =>
  render(
    <LocaleProvider>
      <StatsChart />
    </LocaleProvider>,
  );

// Globals are not enabled in this project's vitest config, so RTL does not
// auto-register cleanup — unmount + reset shared state between tests.
afterEach(() => {
  cleanup();
  forecastState = { forecast: FIXTURE, loading: false };
});

describe("StatsChart", () => {
  it("renders the temperature tab by default with the high/low trend summary", () => {
    renderChart();
    const svg = screen.getByRole("img");
    // hi = max(tempMax) = 26, lo = min(tempMin) = 11 → "High 26°C, Low 11°C".
    expect(svg).toHaveAttribute(
      "aria-label",
      "Temperature: High 26°C, Low 11°C",
    );
  });

  it("exposes the per-day values in the visually-hidden data table (temp)", () => {
    renderChart();
    const table = screen.getByRole("table");
    // Each day row carries both series for the temp tab.
    expect(
      within(table).getByText("High 22°C, Low 12°C"),
    ).toBeInTheDocument();
    expect(
      within(table).getByText("High 26°C, Low 14°C"),
    ).toBeInTheDocument();
    expect(
      within(table).getByText("High 19°C, Low 11°C"),
    ).toBeInTheDocument();
  });

  it("recomputes geometry for the precip tab when selected", () => {
    renderChart();
    // Activate the "Precipitation" tab (role=tab button); fireEvent wraps the
    // state update in act() so the memo re-runs and the SVG re-renders.
    fireEvent.click(screen.getByRole("tab", { name: "Precipitation" }));
    const svg = screen.getByRole("img");
    // Peak probability across the three days = 80%.
    expect(svg).toHaveAttribute("aria-label", "Precipitation: Peak 80%");
    const table = screen.getByRole("table");
    // The cell pairs probability with the rain sum in one node ("10% · 0 mm"), and
    // the peak (80%) can recur (e.g. a summary), so assert each probability is
    // present at least once via a substring matcher.
    expect(within(table).getAllByText(/10%/).length).toBeGreaterThan(0);
    expect(within(table).getAllByText(/40%/).length).toBeGreaterThan(0);
    expect(within(table).getAllByText(/80%/).length).toBeGreaterThan(0);
  });

  it("recomputes geometry for the wind tab when selected", () => {
    renderChart();
    fireEvent.click(screen.getByRole("tab", { name: "Wind" }));
    const svg = screen.getByRole("img");
    // Peak windSpeedMax = 45 km/h (metric, rounded).
    expect(svg).toHaveAttribute("aria-label", "Wind: Peak 45 km/h");
    const table = screen.getByRole("table");
    expect(within(table).getByText("30 km/h")).toBeInTheDocument();
    expect(within(table).getByText("45 km/h")).toBeInTheDocument();
    expect(within(table).getByText("22 km/h")).toBeInTheDocument();
  });

  it("shows only the first four days of a sixteen-day forecast, and says so in the label", () => {
    // Sixteen consecutive days, as the real forecast delivers them.
    const sixteen = Array.from({ length: 16 }, (_, i) => ({
      ...FIXTURE.daily[i % 3],
      date: `2026-06-${String(4 + i).padStart(2, "0")}`,
      tempMax: 20 + i,
      tempMin: 10 + i,
    }));
    forecastState = { forecast: { ...FIXTURE, daily: sixteen }, loading: false };
    renderChart();
    // The header counts the days SHOWN, not the forecast behind them.
    expect(screen.getByText("Weather statistics · 4 days")).toBeInTheDocument();
    // The screen-reader table carries one row per shown day — four, not sixteen.
    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(4);
    // And the trend summary only spans those four: highs 20..23, lows 10..13.
    expect(screen.getByRole("img")).toHaveAttribute("aria-label", "Temperature: High 23°C, Low 10°C");
  });

  it("writes day and value labels as HTML over the chart, never as SVG text that scales with it", () => {
    const { container } = renderChart();
    // Inside the SVG: only graphics. A <text> there shrinks with the card (≈6 px on a phone).
    expect(container.querySelectorAll("svg text")).toHaveLength(0);
    // Over it: one weekday label per shown day, at a fixed CSS size.
    const days = [...container.querySelectorAll('[aria-hidden="true"] span.text-xs')].map((s) => s.textContent);
    expect(days).toHaveLength(FIXTURE.daily.length);
    // And the temperature values are there as well (high 22/26/19, low 12/14/11).
    const vals = [...container.querySelectorAll('[aria-hidden="true"] span.tabular-nums')].map((s) => s.textContent);
    expect(vals).toEqual(expect.arrayContaining(["26°", "11°"]));
  });

  it("shows mm bars instead of an invented probability when every probability is null", () => {
    const daily = FIXTURE.daily.map((d, i) => ({
      ...d,
      precipitationProbability: null,
      precipitationSum: [0, 2, 6][i],
    }));
    forecastState = { forecast: { ...FIXTURE, daily }, loading: false };
    const { container } = renderChart();
    fireEvent.click(screen.getByRole("tab", { name: "Precipitation" }));
    // Aria summary peaks at the wettest day's AMOUNT, never a guessed percentage.
    expect(screen.getByRole("img").getAttribute("aria-label")).toMatch(/^Precipitation: Peak 6(\.0)? mm$/);
    // One bar per day (the 0 mm day is a zero-height bar), scaled to the 6 mm peak:
    // the 2 mm bar is a third as tall as the 6 mm bar.
    const bars = [...container.querySelectorAll('svg rect[fill^="url"]')];
    expect(bars).toHaveLength(3);
    const heights = bars.map((b) => Number(b.getAttribute("height")));
    expect(heights[0]).toBe(0);
    expect(heights[2]).toBeGreaterThan(0);
    expect(heights[1] / heights[2]).toBeCloseTo(1 / 3, 5);
    // Value labels carry mm, no percentage anywhere in the overlay.
    const vals = [...container.querySelectorAll('[aria-hidden="true"] span.tabular-nums')].map((s) => s.textContent);
    expect(vals.some((v) => /6(\.0)? mm/.test(v ?? ""))).toBe(true);
    expect(vals.join(" ")).not.toContain("%");
    // Screen-reader rows likewise: amount only, no dash-percent pairing.
    const table = screen.getByRole("table");
    expect(within(table).getAllByText(/mm/).length).toBe(3);
    expect(table.textContent).not.toContain("%");
  });

  it("keeps the dash but adds the amount on probability-less days in a mixed forecast", () => {
    const daily = FIXTURE.daily.map((d, i) => ({
      ...d,
      precipitationProbability: [null, 40, null][i],
      precipitationSum: [3, 1.2, 0][i],
    }));
    forecastState = { forecast: { ...FIXTURE, daily }, loading: false };
    const { container } = renderChart();
    fireEvent.click(screen.getByRole("tab", { name: "Precipitation" }));
    expect(screen.getByRole("img")).toHaveAttribute("aria-label", "Precipitation: Peak 40%");
    // Only the day WITH a probability gets a bar; mm heights would not be comparable.
    expect(container.querySelectorAll('svg rect[fill^="url"]')).toHaveLength(1);
    const vals = [...container.querySelectorAll('[aria-hidden="true"] span.tabular-nums')].map((s) => s.textContent);
    expect(vals.some((v) => /— · 3(\.0)? mm/.test(v ?? ""))).toBe(true);
    expect(vals).toContain("40%");
  });

  it("falls back to the skeleton while loading (no geometry computed)", () => {
    forecastState = { forecast: null, loading: true };
    renderChart();
    // No chart image is rendered in the loading state.
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });
});
