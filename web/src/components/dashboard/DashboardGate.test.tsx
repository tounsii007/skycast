// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";

// DashboardGate reads the forecast CONTEXT (error / retry / stale) and renders
// one of three states:
//   - error + stale  → a StaleBadge + retry button, children rendered from the
//                       cached (stale) forecast via the real StaleForecastProvider
//   - error only     → the shared ErrorState card (role="alert") with a retry
//   - no error       → the children pass straight through (success)
// We mock ONLY useForecastData so we can drive each branch, but keep the real
// StaleForecastProvider so the stale subtree wiring is exercised end-to-end.

const { useForecastData } = vi.hoisted(() => ({ useForecastData: vi.fn() }));

vi.mock("@/lib/forecast-context", async () => {
  const actual = await vi.importActual<typeof import("@/lib/forecast-context")>(
    "@/lib/forecast-context",
  );
  return { ...actual, useForecastData };
});

import { LocaleProvider } from "@/lib/i18n";
import { DashboardGate } from "./DashboardGate";
import type { Forecast } from "@/lib/types";

function makeForecast(): Forecast {
  return {
    latitude: 52.52,
    longitude: 13.4,
    timezone: "Europe/Berlin",
    current: {
      time: "2026-06-18T12:00",
      temperature: 18,
      apparentTemperature: 17,
      weatherCode: 2,
      isDay: true,
      windSpeed: 14,
      windDirection: 250,
      windGusts: 28,
      humidity: 60,
      pressure: 1013,
      precipitation: 0,
      cloudCover: 40,
      uvIndex: 4,
      visibility: 24000,
    },
    hourly: [],
    daily: [],
  };
}

/** Default context shape; individual tests override the fields they care about. */
function ctx(over: Partial<ReturnType<typeof useForecastData>>) {
  return {
    forecast: null,
    loading: false,
    error: null,
    retry: vi.fn(),
    stale: null,
    ...over,
  };
}

const renderGate = () =>
  render(
    <LocaleProvider>
      <DashboardGate>
        <div data-testid="child">dashboard content</div>
      </DashboardGate>
    </LocaleProvider>,
  );

afterEach(() => {
  vi.clearAllMocks();
  cleanup();
});

describe("DashboardGate", () => {
  it("success (no error): renders children straight through, no error/stale chrome", () => {
    useForecastData.mockReturnValue(ctx({ forecast: makeForecast() }));
    renderGate();

    expect(screen.getByTestId("child")).toBeInTheDocument();
    // No error card, no stale badge, no retry button.
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByText("Try again")).toBeNull();
  });

  it("error only (no stale): renders the ErrorState card with a working retry", () => {
    const retry = vi.fn();
    useForecastData.mockReturnValue(ctx({ error: "offline", retry }));
    renderGate();

    // The shared ErrorState renders role="alert" with the localized copy.
    const alert = screen.getByRole("alert");
    expect(alert).toBeInTheDocument();
    expect(alert).toHaveTextContent("Couldn't load the weather data.");

    // Children are NOT rendered while in the pure-error state.
    expect(screen.queryByTestId("child")).toBeNull();

    // The retry button wires back to the context's retry().
    fireEvent.click(screen.getByText("Try again"));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it("error WITH stale: renders the stale badge + retry AND the children (from cache)", () => {
    const retry = vi.fn();
    useForecastData.mockReturnValue(
      ctx({
        error: "offline",
        retry,
        stale: { forecast: makeForecast(), ts: Date.now() - 5 * 60_000 },
      }),
    );
    renderGate();

    // Stale-while-error: children DO render (sourced from the cached forecast).
    expect(screen.getByTestId("child")).toBeInTheDocument();

    // A stale marker ("Last updated …") and a retry are present...
    expect(screen.getByText(/Last updated/)).toBeInTheDocument();
    const retryBtn = screen.getByText("Try again");
    expect(retryBtn).toBeInTheDocument();

    // ...but the bare ErrorState card is NOT shown (we render the dashboard).
    expect(screen.queryByRole("alert")).toBeNull();

    fireEvent.click(retryBtn);
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it("error present but stale null → falls through to the pure ErrorState (not the stale layout)", () => {
    useForecastData.mockReturnValue(ctx({ error: "offline", stale: null }));
    renderGate();

    // The pure-error branch wins: alert card shown, no stale badge.
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.queryByText(/Last updated/)).toBeNull();
  });
});
