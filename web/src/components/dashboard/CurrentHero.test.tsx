// @vitest-environment jsdom
import { fireEvent, render, screen, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import type { Forecast } from "@/lib/types";
import { LocaleProvider } from "@/lib/i18n";

// Render framer-motion elements as their plain tags so animation props don't
// leak into the DOM or interfere with the assertions.
vi.mock("framer-motion", async () => {
  const { createElement } = await import("react");
  const STRIP = [
    "animate", "initial", "transition", "exit", "variants",
    "whileHover", "whileTap", "whileInView", "drag", "layout",
  ];
  const make = (tag: string) => (p: Record<string, unknown>) => {
    const c: Record<string, unknown> = {};
    for (const k in p) if (!STRIP.includes(k)) c[k] = p[k];
    return createElement(tag, c);
  };
  return {
    motion: new Proxy({}, { get: (_t, tag: string) => make(tag) }),
    // `m` is framer-motion's lightweight LazyMotion API (components import `m as motion`).
    m: new Proxy({}, { get: (_t, tag: string) => make(tag) }),
    AnimatePresence: ({ children }: { children: unknown }) => children,
    MotionConfig: ({ children }: { children: unknown }) => children,
    // CountUp + the hero gate animation on this; force the static/final render so
    // the headline temperature and chips are deterministic in tests.
    useReducedMotion: () => true,
  };
});

// Deterministic forecast fixture: weatherCode 2 → "Partly cloudy" (kind "partly").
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
      tempMax: 22.5,
      tempMin: 12.1,
      precipitationProbability: 10,
      precipitationSum: 0,
      sunrise: "2026-06-04T05:48",
      sunset: "2026-06-04T20:52",
      uvIndexMax: 5,
      windSpeedMax: 30.4, windGustsMax: 30.4,
    },
  ],
};

vi.mock("@/lib/forecast-context", () => ({
  useForecastData: () => ({ forecast: FIXTURE, loading: false }),
}));

vi.mock("@/lib/location-context", () => ({
  useLocation: () => ({
    place: {
      id: 1,
      name: "San Francisco",
      latitude: 37.77,
      longitude: -122.42,
      country: "United States",
      countryCode: "US",
      admin1: "California",
      timezone: "America/Los_Angeles",
    },
    units: "metric",
  }),
}));

// Import AFTER the mocks so the component picks up the mocked hooks.
import { CurrentHero } from "./CurrentHero";

const renderHero = () =>
  render(
    <LocaleProvider>
      <CurrentHero />
    </LocaleProvider>,
  );

// Globals are not enabled in this project's vitest config, so RTL does not
// auto-register cleanup — unmount between tests to keep the DOM deterministic.
afterEach(cleanup);

describe("CurrentHero", () => {
  it("renders the city name as the heading", () => {
    renderHero();
    expect(
      screen.getByRole("heading", { name: "San Francisco" }),
    ).toBeInTheDocument();
  });

  it("renders the rounded current temperature", () => {
    renderHero();
    // fmtTemp(18.4, metric, withDeg=false) → "18"
    expect(screen.getByText("18")).toBeInTheDocument();
  });

  it("renders the English condition label", () => {
    renderHero();
    // weatherCode 2 → kind "partly" → "Partly cloudy".
    // Appears in the condition <div> and as the icon's aria-label.
    expect(screen.getAllByText("Partly cloudy").length).toBeGreaterThan(0);
  });

  it("leads with wind, humidity and 'Feels like' — the rest waits behind a click", () => {
    // The hero used to open with six tiles plus a full-width UV row. Wind and humidity answer
    // the question someone arrives with; dew point, pressure, visibility and cloud cover answer
    // one they rarely ask — and the condition word above ("Partly cloudy") already tells the
    // cloud story. They are collapsed, not deleted.
    renderHero();
    expect(screen.getByText("Wind")).toBeInTheDocument();
    expect(screen.getByText("Humidity")).toBeInTheDocument();
    // "Feels like" shares its parent <div> with the temperature value, so the
    // text is split across nodes — match the leading substring.
    expect(screen.getByText(/Feels like/)).toBeInTheDocument();
    expect(screen.queryByText("Pressure")).toBeNull();
    expect(screen.queryByText("Visibility")).toBeNull();
  });

  it("hands the secondary metrics back on demand, and says so to a screen reader", () => {
    // A disclosure that hides data has to be reachable and announce its state, or the values
    // are simply gone for anyone not using a mouse.
    renderHero();
    const knopf = screen.getByRole("button", { expanded: false });
    fireEvent.click(knopf);
    expect(screen.getByText("Pressure")).toBeInTheDocument();
    expect(screen.getByText("Visibility")).toBeInTheDocument();
    expect(screen.getByRole("button", { expanded: true })).toBeInTheDocument();
  });

  it("exposes the animated weather icon as an accessible image with a label", () => {
    renderHero();
    const icon = screen.getByRole("img");
    expect(icon).toHaveAttribute("aria-label", "Partly cloudy");
  });

  it("surfaces gusts as a Wind sub-line when they exceed the mean wind (no dash)", () => {
    renderHero();
    // fixture: wind 14.2 < gusts 28.6 → the Wind chip gains a "gusts …" sub-line,
    // and nothing in the grid renders the unavailable dash (visibility 24 km, uv 4…).
    expect(screen.getByText(/gusts/i)).toBeInTheDocument();
    expect(screen.queryByText("—")).toBeNull();
  });

  it("omits the gusts sub-line when gusts do not exceed the mean wind (MET Norway fallback floors them)", () => {
    const orig = FIXTURE.current.windGusts;
    FIXTURE.current.windGusts = FIXTURE.current.windSpeed; // floored, as on the fallback
    try {
      renderHero();
      // No standalone Gusts tile anymore, and the sub-line is hidden rather than
      // showing a dash — so neither "gusts" nor "—" appears.
      expect(screen.queryByText(/gusts/i)).toBeNull();
      expect(screen.queryByText("—")).toBeNull();
    } finally {
      FIXTURE.current.windGusts = orig;
    }
  });
});
