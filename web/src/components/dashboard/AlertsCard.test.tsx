// @vitest-environment jsdom
import { render, screen, cleanup, act } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import type { Forecast } from "@/lib/types";
import { LocaleProvider } from "@/lib/i18n";

const baseDaily = {
  date: "2026-06-18", weatherCode: 2, tempMax: 28, tempMin: 15,
  precipitationProbability: 10, precipitationSum: 0,
  sunrise: "2026-06-18T05:10", sunset: "2026-06-18T21:41",
  uvIndexMax: 6, windSpeedMax: 20, windGustsMax: 20,
};
const base: Forecast = {
  latitude: 50.8, longitude: 8.77, timezone: "Europe/Berlin",
  current: {
    time: "2026-06-18T12:00", temperature: 24, apparentTemperature: 24, weatherCode: 2,
    isDay: true, windSpeed: 8, windDirection: 250, windGusts: 20, humidity: 58,
    pressure: 1017, precipitation: 0, cloudCover: 40, uvIndex: 4, visibility: 24000,
  },
  hourly: [],
  daily: [baseDaily],
};
const CALM: Forecast = base;
const HOT: Forecast = { ...base, daily: [{ ...baseDaily, tempMax: 39 }] }; // ≥35 → heat alert

let forecast: Forecast | null = CALM;
vi.mock("@/lib/forecast-context", () => ({ useForecastData: () => ({ forecast }) }));
vi.mock("@/lib/location-context", () => ({ useLocation: () => ({ place: { id: 1, name: "Marburg", latitude: 50.8, longitude: 8.77 }, units: "metric" }) }));
vi.mock("@/lib/hooks", () => ({ useAirQuality: () => ({ data: null }) }));
// Steuerbar, damit der Doppel-Fall geprueft werden kann: die Route liefert AUCH die im
// Java-Backend berechneten Meldungen, und genau die kollidierten mit deriveAlerts.
let official: unknown[] = [];
vi.mock("@/lib/warnings", () => ({ fetchOfficialWarnings: () => Promise.resolve(official) }));

import { AlertsCard } from "./AlertsCard";

const renderCard = async () => {
  const r = render(<LocaleProvider><AlertsCard /></LocaleProvider>);
  await act(async () => {}); // flush the official-warnings effect
  return r;
};

afterEach(() => { cleanup(); forecast = CALM; official = []; });

describe("AlertsCard", () => {
  it("keeps the all-clear to one row instead of a full-height panel", async () => {
    // Measured on /de on 04.09.2026: the all-clear was 220 px at the TOP of the sidebar —
    // h-full, a 48 px shield, two stacked lines — and on a calm day (most days) it was the
    // first thing a reader met. It says the same thing in one row now. The two markers that
    // made it tall are what this pins: `h-full` on the card, and the centring wrapper.
    const { container } = await renderCard();
    const karte = container.querySelector('[class*="rounded-3xl"], [class*="glass"]');
    expect(karte, "the all-clear card should render").toBeTruthy();
    expect(karte!.className).not.toContain("h-full");
    expect(container.querySelector(".flex-1.flex-col.items-center")).toBeNull();
    // …and the reassurance itself is still there, unchanged.
    expect(screen.getByText(/Marburg/)).toBeTruthy();
  });

  it("shows the all-clear state when nothing is warned", async () => {
    const { container } = await renderCard();
    expect(screen.queryByText("🔥")).toBeNull(); // no heat (or any) alert tile
    expect(container.textContent && container.textContent.length).toBeGreaterThan(0);
  });

  it("surfaces a heat alert when a day is ≥35°C", async () => {
    forecast = HOT;
    await renderCard();
    expect(screen.getByText("🔥")).toBeInTheDocument(); // heat alert tile icon
  });

  it("falls back to a skeleton while the forecast loads", async () => {
    forecast = null;
    await renderCard();
    expect(screen.queryByText("🔥")).toBeNull();
  });

  // ── Der Anlassfall vom 31.08.2026 ────────────────────────────────────────────────
  // Live stand dieselbe Lage ZWEIMAL in dieser Karte: einmal aus dem Java-Backend
  // (englischer Text, Abzeichen "WEATHERVIO-BACKEND"), einmal aus deriveAlerts
  // (uebersetzt). Die Karte hing die Listen nur aneinander.
  it("zeigt eine Lage nur EINMAL, auch wenn Backend und Browser sie beide melden", async () => {
    forecast = HOT;
    official = [
      {
        id: "backend-Heat",
        severity: "warning",
        icon: "🔥",
        title: "Hitze · Rot",
        detail: "Extreme heat expected. Stay hydrated and avoid the midday sun.",
        source: "",
        derived: true,
        kind: "heat",
        area: "",
      },
    ];
    await renderCard();
    // Genau ein Hitze-Eintrag — nicht zwei.
    expect(screen.getAllByText("🔥")).toHaveLength(1);
    // Und es ist die im Browser gerechnete Fassung: der englische Backend-Text fehlt.
    expect(screen.queryByText(/Extreme heat expected/)).toBeNull();
  });

  it("zeigt kein Herkunfts-Abzeichen fuer eine selbst berechnete Meldung", async () => {
    forecast = HOT;
    official = [
      { id: "backend-Heat", severity: "warning", icon: "🔥", title: "Hitze · Rot",
        detail: "Extreme heat.", source: "", derived: true, kind: "heat", area: "" },
    ];
    const { container } = await renderCard();
    expect(container.textContent).not.toMatch(/weathervio-backend/i);
  });

  it("laesst eine AMTLICHE Warnung gewinnen — samt ihrem Herkunfts-Abzeichen", async () => {
    forecast = HOT;
    official = [
      { id: "dwd-1", severity: "warning", icon: "🔥", title: "Hitze · Rot",
        detail: "Landkreis Marburg-Biedenkopf", source: "DWD", kind: "heat",
        area: "Landkreis Marburg-Biedenkopf" },
    ];
    await renderCard();
    expect(screen.getAllByText("🔥")).toHaveLength(1);
    expect(screen.getByText("DWD")).toBeInTheDocument();
  });
});
