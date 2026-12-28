// @vitest-environment jsdom
import { render, screen, cleanup, within, fireEvent } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import type { Forecast } from "@/lib/types";
import { LocaleProvider } from "@/lib/i18n";

const hour = (over: Partial<Forecast["hourly"][number]>): Forecast["hourly"][number] => ({
  time: "2026-06-18T12:00",
  temperature: 24,
  apparentTemperature: 24,
  weatherCode: 2,
  isDay: true,
  windSpeed: 8,
  windGusts: 14,
  humidity: 58,
  precipitation: 0,
  precipitationProbability: 0,
  cloudCover: 40,
  uvIndex: 6,
  ...over,
});

const FIXTURE: Forecast = {
  latitude: 50.8,
  longitude: 8.77,
  timezone: "Europe/Berlin",
  current: { ...hour({}), time: "2026-06-18T12:00", windDirection: 250, pressure: 1017, visibility: 24000 } as Forecast["current"],
  hourly: [
    hour({ time: "2026-06-18T12:00", humidity: 58, precipitationProbability: 0 }),
    hour({ time: "2026-06-18T13:00", humidity: 80, precipitationProbability: 45 }),
    hour({ time: "2026-06-18T14:00", humidity: 41, precipitationProbability: 0 }),
  ],
  daily: [],
};

let state: { forecast: Forecast | null; loading: boolean } = { forecast: FIXTURE, loading: false };
vi.mock("@/lib/forecast-context", () => ({ useForecastData: () => state }));
vi.mock("@/lib/location-context", () => ({ useLocation: () => ({ units: "metric" }) }));

import { HourlyStrip } from "./HourlyStrip";

const renderStrip = () => render(<LocaleProvider><HourlyStrip /></LocaleProvider>);
afterEach(() => { cleanup(); state = { forecast: FIXTURE, loading: false }; });

describe("HourlyStrip", () => {
  it("keeps reported zero separate from the forecast condition and rain amount", () => {
    state = { loading: false, forecast: { ...FIXTURE, hourly: [hour({ weatherCode: 61, precipitation: 1.2, precipitationProbability: 0 }), ...FIXTURE.hourly.slice(1)] } };
    const { container } = renderStrip();
    const first = within(screen.getByRole("group")).getAllByRole("button")[0];
    expect(first).toHaveAccessibleName(/Rain.*0\s?%/i);
    expect(container.querySelector('[aria-live="polite"]')).toHaveTextContent(/0\s?%/);
  });

  it("uses one tab stop and arrow, Home and End keys to change the selected hour", () => {
    renderStrip();
    const buttons = within(screen.getByRole("group")).getAllByRole("button");
    expect(buttons.map(b => b.tabIndex)).toEqual([0, -1, -1]);
    buttons[0].focus();
    fireEvent.keyDown(buttons[0], { key: "ArrowRight" });
    expect(document.activeElement).toBe(buttons[1]);
    expect(buttons[1]).toHaveAttribute("aria-pressed", "true");
    expect(buttons.map(b => b.tabIndex)).toEqual([-1, 0, -1]);
    fireEvent.keyDown(buttons[1], { key: "End" });
    expect(document.activeElement).toBe(buttons[2]);
    fireEvent.keyDown(buttons[2], { key: "Home" });
    expect(document.activeElement).toBe(buttons[0]);
  });

  it("renders an hour chip per hour and the selected-hour detail panel", () => {
    renderStrip();
    const chips = within(screen.getByRole("group")).getAllByRole("button");
    expect(chips.length).toBe(3);
    // detail for the first hour shows its (distinct) humidity
    expect(screen.getByText("58%")).toBeInTheDocument();
  });

  it("swaps the detail panel when another hour is selected", () => {
    renderStrip();
    const chips = within(screen.getByRole("group")).getAllByRole("button");
    fireEvent.click(chips[1]);
    expect(screen.getByText("80%")).toBeInTheDocument(); // 13:00 humidity
  });

  it("zeigt die Regenzahl nur, wo es etwas zu sagen gibt — trockene Stunden bleiben still", () => {
    // GEAENDERT mit dem Redesign (§26). Vorher trug JEDE Kachel ihre Zahl, auch "0%". Auf
    // einer 64 px schmalen Kachel kostet das eine ganze Zeile, um zu sagen, dass nichts
    // passiert — und die Vorlagen zeigen in der Stundenleiste ueberhaupt keine Zahl, nur
    // Uhrzeit, Symbol und Grad.
    //
    // Die Schwelle steht bei 20 %: darunter sagt die Zahl nichts, was das Wettersymbol nicht
    // schon sagt. Darueber faellt sie auf, WEIL die stillen Stunden daneben keine tragen.
    renderStrip();
    const chips = within(screen.getByRole("group")).getAllByRole("button");
    expect(within(chips[0]).queryByText(/%/)).toBeNull();
    expect(within(chips[2]).queryByText(/%/)).toBeNull();
    // Die nasse Stunde traegt sie sehr wohl.
    expect(within(chips[1]).getByText(/%/)).toBeInTheDocument();
  });

  it("falls back to a skeleton while loading", () => {
    state = { forecast: null, loading: true };
    renderStrip();
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
  });
});


it("retains a selected, keyboard reachable hour when refreshed data has fewer hours", () => {
  const { rerender } = renderStrip();
  const buttons = within(screen.getByRole("group")).getAllByRole("button");
  fireEvent.click(buttons[2]);
  state = { loading: false, forecast: { ...FIXTURE, hourly: FIXTURE.hourly.slice(0, 1) } };
  rerender(<LocaleProvider><HourlyStrip /></LocaleProvider>);
  const remaining = within(screen.getByRole("group")).getByRole("button");
  expect(remaining).toHaveAttribute("aria-pressed", "true");
  expect(remaining.tabIndex).toBe(0);
  expect(screen.getByText("58%")).toBeInTheDocument();
});
