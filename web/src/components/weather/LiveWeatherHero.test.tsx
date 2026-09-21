// @vitest-environment jsdom
/**
 * DIE ORTSSEITE BLEIBT NICHT EINE HALBE STUNDE AUF DEM VERLAUF STEHEN.
 *
 * Kennt die Ablage den Ort beim ISR-Rendern noch nicht, rendert die Seite `pending` — und
 * wurde bis zu 30 Minuten so ausgeliefert, obwohl das Foto nach Sekunden bereitlag.
 */
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, act, cleanup } from "@testing-library/react";
import { LiveWeatherHero } from "./LiveWeatherHero";
import { weatherTheme } from "@/lib/weather/themes";

const FOTO = {
  type: "photo",
  src: "/api/photo/tn/gafsa?w=1280",
  srcSet: "/api/photo/tn/gafsa?w=1280 1280w",
  place: "Gafsa, Tunisia",
  attribution: { photographer: "Habib M'henni", provider: "wikimedia", providerName: "Wikimedia Commons", providerUrl: "https://commons.wikimedia.org/" },
};

function eigenschaften() {
  return {
    as: "div" as const,
    place: "Gafsa",
    temperature: "24°",
    condition: "Klar",
    weatherCode: 0,
    isDay: true,
    theme: weatherTheme({ code: 0, kind: "clear", isDay: true }),
    metrics: [],
    livePlace: { countryCode: "TN", slug: "gafsa", name: "Gafsa", country: "Tunisia", lat: 34.42, lon: 8.78 },
    photoAltText: "Gafsa, Tunesien",
    creditTemplate: "Foto: {name} · {provider}",
  };
}

async function abwarten() {
  for (let k = 0; k < 6; k++) await Promise.resolve();
}

describe("LiveWeatherHero", () => {
  const realFetch = globalThis.fetch;
  afterEach(() => {
    cleanup();
    globalThis.fetch = realFetch;
  });

  it("holt das Foto nach, wenn der Server noch suchte — mit ALT-Text und Nachweis", async () => {
    globalThis.fetch = vi.fn(async () => new Response(JSON.stringify(FOTO), { status: 200 })) as unknown as typeof fetch;
    const { container } = render(<LiveWeatherHero {...eigenschaften()} hero={{ type: "weather-fallback", pending: true }} />);
    await act(abwarten);
    const img = container.querySelector("img");
    expect(img?.getAttribute("alt")).toBe("Gafsa, Tunesien");
    expect(container.textContent).toContain("Foto: Habib M'henni · Wikimedia Commons");
  });

  it("fragt nicht, wenn der Server eine endgueltige Antwort hatte", async () => {
    const f = vi.fn();
    globalThis.fetch = f as unknown as typeof fetch;
    const { container } = render(<LiveWeatherHero {...eigenschaften()} hero={{ type: "weather-fallback" }} />);
    await act(abwarten);
    expect(f).not.toHaveBeenCalled();
    expect(container.querySelector("img")).toBeNull();
  });
});
