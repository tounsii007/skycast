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
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup, act } from "@testing-library/react"; 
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
    expect(dl).toHaveClass("grid-cols-1", "@min-[14rem]:grid-cols-2", "@lg:grid-cols-4");
    for (const k of kacheln) expect(k.className).not.toMatch(/col-span/);
  });

  it("drei Werte: die letzte Kachel fuellt schmal beide Spalten, breit liegen drei nebeneinander", () => {
    const { dl, kacheln } = leiste(3);
    expect(dl).toHaveClass("@lg:grid-cols-3");
    expect(kacheln[2]).toHaveClass("@min-[14rem]:@max-lg:col-span-2");
    expect(kacheln[0].className).not.toMatch(/col-span/);
  });

  it("fuenf Werte: breit 3 + 2 auf einem Sechserraster, schmal fuellt die fuenfte beide Spalten", () => {
    const { dl, kacheln } = leiste(5);
    expect(dl).toHaveClass("@lg:grid-cols-6");
    expect(kacheln.slice(0, 3).every((k) => k.classList.contains("@lg:col-span-2"))).toBe(true);
    expect(kacheln.slice(3).every((k) => k.classList.contains("@lg:col-span-3"))).toBe(true);
    expect(kacheln[4]).toHaveClass("@min-[14rem]:@max-lg:col-span-2");
    // Die Summe muss das Raster genau fuellen: 3x2 + 2x3 = 12 = zwei Reihen zu sechs.
    const summe = kacheln.reduce((a, k) => a + (k.classList.contains("@lg:col-span-3") ? 3 : 2), 0);
    expect(summe).toBe(12);
  });
});

/**
 * DER NACHWEIS GEHOERT ZUM GELADENEN BILD.
 *
 * WeatherHero rendert den Fotonachweis serverseitig in `[data-hero-credit]` (anfangs
 * opacity-0, Platz reserviert). WeatherHeroPhoto schaltet ihn erst nach dem
 * Bild-onLoad sichtbar; bei Fehler oder Lade-Timeout (~8 s) verschwinden Bild UND
 * Nachweis. Oben ist die Komponente gemockt — hier laeuft die echte (importActual)
 * in derselben Rahmenstruktur, die WeatherHero erzeugt.
 */
describe("WeatherHeroPhoto · Nachweis", () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  async function hero() {
    const { WeatherHeroPhoto } = await vi.importActual<typeof import("./WeatherHeroPhoto")>("./WeatherHeroPhoto");
    return render(
      <section data-weather-hero>
        <WeatherHeroPhoto
          src="/api/photo/de/marburg?w=1280"
          srcSet=""
          sizes="100vw"
          objectPosition="50% 42%"
          filter="none"
          alt="Marburg, Deutschland"
          priority
        />
        <div data-hero-credit className="opacity-0">
          Foto: Beispiel · Anbieter
        </div>
      </section>,
    );
  }

  const credit = () => screen.getByText(/Foto: Beispiel/);

  it("zeigt den Nachweis erst nach dem Bild-onLoad", async () => {
    await hero();
    const img = screen.getByRole("img", { name: "Marburg, Deutschland" });
    expect(credit().style.opacity).not.toBe("1");
    expect(img).not.toHaveAttribute("data-hero-loaded");
    fireEvent.load(img);
    expect(img).toHaveAttribute("data-hero-loaded", "true");
    expect(credit().style.opacity).toBe("1");
  });

  it("entfernt Bild und Nachweis bei einem Ladefehler", async () => {
    await hero();
    fireEvent.error(screen.getByRole("img", { name: "Marburg, Deutschland" }));
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(credit().style.display).toBe("none");
  });

  it("entfernt Bild und Nachweis, wenn das Laden ~8 s haengt", async () => {
    vi.useFakeTimers();
    await hero();
    expect(screen.getByRole("img")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(7_999);
    });
    expect(screen.getByRole("img")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(credit().style.display).toBe("none");
  });

  it("laesst ein rechtzeitig geladenes Bild ueber den Timeout hinaus stehen", async () => {
    vi.useFakeTimers();
    await hero();
    fireEvent.load(screen.getByRole("img"));
    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(screen.getByRole("img")).toBeInTheDocument();
    expect(credit().style.opacity).toBe("1");
  });
}); 
