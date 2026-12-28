// @vitest-environment jsdom
import { render, screen, cleanup, fireEvent } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import type { Forecast } from "@/lib/types";
import { LocaleProvider } from "@/lib/i18n";
import { exampleForecast } from "@/lib/example-weather";
import type { HeroResolution } from "@/lib/images/types";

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

let forecast = FIXTURE;
let heroImage: HeroResolution = { type: "weather-fallback" };
vi.mock("@/lib/forecast-context", () => ({
  useForecastData: () => ({ forecast, loading: false }),
}));
vi.mock("@/lib/images/use-hero", () => ({ useHeroImage: () => heroImage }));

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
afterEach(() => {
  cleanup();
  forecast = FIXTURE;
  heroImage = { type: "weather-fallback" };
});

describe("CurrentHero", () => {
  it("keeps the city photo when the displayed temperatures are examples", () => {
    forecast = exampleForecast(FIXTURE.latitude, FIXTURE.longitude, "America/Los_Angeles", Date.UTC(2026, 10, 23, 18));
    heroImage = { type: "photo", src: "/api/hero/image/us/san-francisco", place: "San Francisco" };
    renderHero();
    expect(screen.getByText(/Example data/)).toBeTruthy();
    expect(screen.getByRole("img", { name: /San Francisco/ }).getAttribute("src")).toBe(heroImage.src);
    expect(screen.getByText(String(forecast.current.temperature))).toBeInTheDocument();
  });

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

  it("fuehrt mit den Werten, die man beim Oeffnen sucht — je genau EINMAL", () => {
    // Die Kachelreihe von frueher ist die Glasleiste des Hero geworden: Wind, Feuchte, Sicht,
    // Luftdruck — und seit dem 21.09.2026 auch die Bewoelkung, die vorher in einer eigenen
    // Karte darunter stand. "Je einmal" ist hier die eigentliche Probe: die Leiste hat KEINE
    // zwei Fassungen fuer schmal und breit, und eine Dopplung waere genau das, was der Umbau
    // ausraeumen sollte.
    renderHero();
    for (const wert of ["Wind", "Humidity", "Visibility", "Pressure", "Cloud"]) {
      expect(screen.getAllByText(wert), wert).toHaveLength(1);
    }
    // "Feels like" teilt sich seinen <div> mit dem Wert — deshalb ueber den Anfang gematcht.
    expect(screen.getByText(/Feels like/)).toBeInTheDocument();
  });

  it("keeps dew point in the specialist views and exposes a mobile detail toggle", () => {
    // Wunsch des Betreibers (21.09.2026): die Karte mit Taupunkt und Bewoelkung unter dem Hero
    // faellt weg, die Bewoelkung wandert in den Hero. Der Taupunkt bleibt den Fachansichten.
    render(<LocaleProvider><CurrentHero compact /></LocaleProvider>);
    expect(screen.queryByText("Dew pt")).toBeNull();
    expect(screen.getByRole("button", { expanded: false })).toBeInTheDocument();
    expect(screen.queryByRole("button", { expanded: true })).toBeNull();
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
    // Der Wind steht jetzt EINMAL da (in der Glasleiste des Hero), und die Boe ist seine
    // Nebenzeile. Beim Umbau war sie zwischenzeitlich ganz verschwunden — eine Windangabe
    // ohne Boe ist bei Sturm die halbe Auskunft.
    expect(screen.getAllByText(/gusts/i)).toHaveLength(1);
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

// ---------------------------------------------------------------------------------------------
// Die Modell-Pille ("Model agreement · High confidence") ist aus dem Hero entfernt (Wunsch des
// Betreibers, 21.09.2026). Sie darf auch bei vorhandener Modellstreuung nicht zurueckkommen.
// ---------------------------------------------------------------------------------------------

describe("CurrentHero · keine Modell-Pille", () => {
  afterEach(() => {
    delete FIXTURE.tempSpread;
  });

  for (const spread of [0.5, 2, 5]) {
    it(`zeigt keine Modell-Uebereinstimmung, auch nicht bei Streuung ${spread}`, () => {
      FIXTURE.tempSpread = spread;
      renderHero();
      expect(screen.queryByTitle("Model agreement")).toBeNull();
      expect(screen.queryByText(/Model agreement|confidence/i)).toBeNull();
    });
  }
});


it("offers an accessible mobile detail control in the compact homepage hero", () => {
  render(<LocaleProvider><CurrentHero compact /></LocaleProvider>);
  const button = screen.getByRole("button", { name: "Show weather details" });
  expect(button).toHaveAttribute("aria-expanded", "false");
  expect(document.getElementById(button.getAttribute("aria-controls")!)).toBeInTheDocument();
  fireEvent.click(button);
  expect(button).toHaveAttribute("aria-expanded", "true");
  expect(button).toHaveAccessibleName("Hide weather details");
  fireEvent.click(button);
  expect(button).toHaveAttribute("aria-expanded", "false");
});
