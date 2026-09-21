// @vitest-environment jsdom
/**
 * DIE GLASLEISTE ENDET NIE IN EINEM LOCH.
 *
 * Das Raster traegt die Randfarbe als Grund (so entstehen die Trennlinien), und wo keine Kachel
 * liegt, steht diese Farbe als dunkler Block. Seit die Bewoelkung im Hero steht (21.09.2026),
 * gibt es je nach Anbieter drei, vier oder fuenf Werte — fuenf, wenn die Sichtweite geliefert
 * wird. Fuer jede dieser Zahlen muss das Raster voll aufgehen, schmal wie breit.
 *
 * jsdom wertet keine Container-Abfragen aus. Geprueft wird deshalb die KLASSENVERGABE; die
 * Geometrie selbst misst e2e/viewport.spec.ts im echten Browser.
 */
import { describe, it, expect, vi } from "vitest";
import { render } from "@testing-library/react";
import type { HeroMetric } from "./WeatherHero";

vi.mock("@/components/ui/AnimatedWeatherIcon", () => ({ AnimatedWeatherIcon: () => null }));
vi.mock("./WeatherHeroDecor", () => ({ WeatherHeroDecor: () => null }));
vi.mock("./WeatherHeroPhoto", () => ({ WeatherHeroPhoto: () => null }));

import { WeatherHero } from "./WeatherHero";
import { weatherTheme } from "@/lib/weather/themes";

const WERTE: HeroMetric[] = [
  { key: "wind", label: "Wind", value: "18 km/h", icon: null },
  { key: "humidity", label: "Luftfeuchtigkeit", value: "83 %", icon: null },
  { key: "visibility", label: "Sicht", value: "26 km", icon: null },
  { key: "pressure", label: "Luftdruck", value: "1021 hPa", icon: null },
  { key: "clouds", label: "Bewoelkung", value: "14 %", icon: null },
];

function leiste(n: number) {
  const { container } = render(
    <WeatherHero
      place="Mahdia"
      temperature="23°"
      condition="Klar"
      weatherCode={0}
      isDay
      theme={weatherTheme({ code: 0, kind: "clear", isDay: true })}
      hero={{ type: "weather-fallback" }}
      metrics={WERTE.slice(0, n)}
    />,
  );
  const dl = container.querySelector("dl")!;
  return { dl, kacheln: [...dl.children] as HTMLElement[] };
}

describe("Glasleiste des Hero", () => {
  it("richtet sich nach der Breite des HERO, nicht des Fensters", () => {
    const { dl } = leiste(4);
    expect(dl.parentElement!.className).toContain("@container");
    expect(dl.className).not.toMatch(/(^|\s)sm:grid-cols/);
  });

  it("vier Werte: zwei Spalten schmal, vier breit — ohne Spannweite", () => {
    const { dl, kacheln } = leiste(4);
    expect(dl).toHaveClass("grid-cols-2", "@lg:grid-cols-4");
    for (const k of kacheln) expect(k.className).not.toMatch(/col-span/);
  });

  it("drei Werte: die letzte Kachel fuellt schmal beide Spalten, breit liegen drei nebeneinander", () => {
    const { dl, kacheln } = leiste(3);
    expect(dl).toHaveClass("@lg:grid-cols-3");
    expect(kacheln[2]).toHaveClass("@max-lg:col-span-2");
    expect(kacheln[0].className).not.toMatch(/col-span/);
  });

  it("fuenf Werte: breit 3 + 2 auf einem Sechserraster, schmal fuellt die fuenfte beide Spalten", () => {
    const { dl, kacheln } = leiste(5);
    expect(dl).toHaveClass("@lg:grid-cols-6");
    expect(kacheln.slice(0, 3).every((k) => k.classList.contains("@lg:col-span-2"))).toBe(true);
    expect(kacheln.slice(3).every((k) => k.classList.contains("@lg:col-span-3"))).toBe(true);
    expect(kacheln[4]).toHaveClass("@max-lg:col-span-2");
    // Die Summe muss das Raster genau fuellen: 3x2 + 2x3 = 12 = zwei Reihen zu sechs.
    const summe = kacheln.reduce((a, k) => a + (k.classList.contains("@lg:col-span-3") ? 3 : 2), 0);
    expect(summe).toBe(12);
  });
});
