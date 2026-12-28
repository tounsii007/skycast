// @vitest-environment jsdom
/**
 * DAS HERO-FOTO TRAEGT NIE EIN LEERES ALT.
 *
 * Warum das eine eigene Datei wert ist: `WeatherHero.raster.test.tsx` mockt `WeatherHeroPhoto`
 * weg (es geht dort um die Glasleiste) und kann das Attribut deshalb gar nicht sehen. Genau
 * so entsteht die Luecke, die hier geschlossen wird.
 *
 * Der Anlass (03.10.2026): Bing Webmasters zaehlt `alt=""` als FEHLENDES Attribut. Bei den
 * Kartenkacheln war es ein echter Befund (144 Bilder gemessen), beim Hero NICHT — alle drei
 * Aufrufstellen uebergeben heute einen Text, und `hasPhoto` prueft dieselbe Bedingung wie sie
 * (`type === "photo"`). `photoAlt` ist aber OPTIONAL, und `place` ist Pflicht. Die Luecke ist
 * also die naechste Aufrufstelle, nicht der Bestand — und ein Test, der nur den Bestand
 * abfragt, haette sie nicht gehalten.
 */
import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import type { HeroResolution } from "@/lib/images/types";

vi.mock("@/components/ui/AnimatedWeatherIcon", () => ({ AnimatedWeatherIcon: () => null }));
vi.mock("./WeatherHeroDecor", () => ({ WeatherHeroDecor: () => null }));

import { WeatherHero } from "./WeatherHero";
import { weatherTheme } from "@/lib/weather/themes";

const FOTO: HeroResolution = {
  type: "photo",
  src: "/api/photo/de/marburg",
  srcSet: "/api/photo/de/marburg?w=640 640w",
  objectPosition: "50% 42%",
  dominantColor: "#334155",
};

function hero(props: { photoAlt?: string; heroBild?: HeroResolution }) {
  const { container } = render(
    <WeatherHero
      place="Marburg"
      temperature="12°"
      condition="Bewoelkt"
      weatherCode={3}
      isDay
      theme={weatherTheme({ code: 3, kind: "cloudy", isDay: true })}
      hero={props.heroBild ?? FOTO}
      metrics={[]}
      photoAlt={props.photoAlt}
    />,
  );
  return container.querySelector("img");
}

describe("Alternativtext des Hero-Fotos", () => {
  it("uebernimmt den mitgegebenen Text", () => {
    expect(hero({ photoAlt: "Marburg, Deutschland" })?.getAttribute("alt")).toBe("Marburg, Deutschland");
  });

  it("faellt auf den Ortsnamen zurueck, wenn die Aufrufstelle nichts mitgibt", () => {
    // DIE eigentliche Zusicherung: ohne Prop stand hier `alt=""`.
    expect(hero({})?.getAttribute("alt")).toBe("Marburg");
  });

  it("faellt auch zurueck, wenn der Text leer oder nur Leerraum ist", () => {
    // `[cityLoc, countryLoc].filter(Boolean).join(", ")` kann leer ausgehen — ein `??` haette
    // diesen Fall durchgelassen, weil "" nicht nullish ist.
    expect(hero({ photoAlt: "" })?.getAttribute("alt")).toBe("Marburg");
    expect(hero({ photoAlt: "   " })?.getAttribute("alt")).toBe("Marburg");
  });

  it("nennt nicht den Dateinamen oder eine Bildnummer (§39)", () => {
    const alt = hero({ photoAlt: "Marburg, Deutschland" })?.getAttribute("alt") ?? "";
    expect(alt).not.toMatch(/\.(jpe?g|png|webp|avif)\b/i);
    expect(alt).not.toMatch(/image\d|\bimg\b|background/i);
  });

  it("rendert gar kein Bild, wenn der Hero kein Foto traegt", () => {
    // Dann liegt dort ein Verlauf — und ein `<img>`, das es nicht gibt, kann auch kein
    // fehlendes alt haben. Diese Zeile haelt die Bedingung fest, auf der alles andere ruht.
    expect(hero({ heroBild: { type: "weather-fallback" } })).toBeNull();
  });
});
