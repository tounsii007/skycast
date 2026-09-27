// @vitest-environment jsdom
/**
 * Die Kartenvorschau (§29). Zwei Dinge sind hier pruefenswert und beide sind leicht zu
 * verlieren: dass der ORT in der Mitte liegt (sonst zeigt die Karte die Nachbarregion), und
 * dass die Kacheln ueber den EIGENEN Proxy kommen (sonst ist es eine Drittanbieter-Anfrage
 * aus dem Browser, §48).
 */
import { describe, expect, it, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { WeatherRadarPreview } from "./WeatherRadarPreview";

afterEach(cleanup);

const BASIS = {
  label: "Niederschlag",
  place: "Marburg",
  lat: 50.8022,
  lon: 8.7668,
  href: "/rain-nowcast/germany/marburg",
  linkLabel: "Regenradar",
} as const;

describe("WeatherRadarPreview", () => {
  it("holt JEDE Kachel ueber den eigenen Proxy, nie beim Anbieter", () => {
    const { container } = render(<WeatherRadarPreview {...BASIS} />);
    const imgs = [...container.querySelectorAll("img")];
    expect(imgs.length).toBe(9); // 3x3
    for (const img of imgs) {
      // Bewusst auf `arcgis` festgenagelt und nicht auf "irgendeinen Proxy-Pfad" gelockert:
      // ein Rueckfall auf CARTO soll hier rot werden, nicht durchrutschen.
      expect(img.getAttribute("src")).toMatch(/^\/api\/tiles\/arcgis\//);
      expect(img.getAttribute("src")).not.toMatch(/^https?:/);
    }
  });

  it("verschiebt das Kachelraster so, dass der Ort in der Mitte liegt", () => {
    // Ohne die Verschiebung saesse der Ort irgendwo am Rand: die Kachelgrenzen liegen nicht
    // dort, wo die Stadt liegt. Die Probe: zwei Orte in DERSELBEN Kachel muessen
    // VERSCHIEDEN verschoben werden.
    const { container: a } = render(<WeatherRadarPreview {...BASIS} />);
    const shiftA = (a.querySelector('[style*="translate"]') as HTMLElement).style.transform;
    cleanup();
    const { container: b } = render(<WeatherRadarPreview {...BASIS} lat={50.9} lon={8.9} />);
    const shiftB = (b.querySelector('[style*="translate"]') as HTMLElement).style.transform;
    expect(shiftA).not.toBe(shiftB);
    expect(shiftA).toMatch(/translate\(-\d+(\.\d+)?px, -\d+(\.\d+)?px\)/);
  });

  it("nennt den Ort und fuehrt zur richtigen Ansicht", () => {
    render(<WeatherRadarPreview {...BASIS} />);
    expect(screen.getByText("Marburg")).toBeInTheDocument();
    const links = screen.getAllByRole("link");
    for (const l of links) expect(l).toHaveAttribute("href", "/rain-nowcast/germany/marburg");
  });

  it("rendert nichts bei unbrauchbaren Koordinaten, statt eine Karte der Nordsee zu zeigen", () => {
    const { container } = render(<WeatherRadarPreview {...BASIS} lat={NaN} lon={NaN} />);
    expect(container.firstChild).toBeNull();
  });

  it("waehlt die helle Kartenvariante am Tag und die dunkle in der Nacht", () => {
    // Seit v1.35.27 Esri statt CARTO (das ohne API-Schluessel "API KEY REQUIRED" auf jede
    // Kachel druckte, mit Status 200). Der Nachweis muss den Anbieter nennen, der WIRKLICH
    // liefert — er stand nach dem Wechsel noch auf CARTO, und genau das hat dieser Test
    // gefunden.
    const { container: hell } = render(<WeatherRadarPreview {...BASIS} scheme="light" />);
    expect(hell.querySelector("img")?.getAttribute("src")).toContain("graylight");
    expect(hell.textContent).toContain("© Esri · © OpenStreetMap");
    cleanup();
    const { container: dunkel } = render(<WeatherRadarPreview {...BASIS} scheme="dark" />);
    expect(dunkel.querySelector("img")?.getAttribute("src")).toContain("graydark");
  });
});
