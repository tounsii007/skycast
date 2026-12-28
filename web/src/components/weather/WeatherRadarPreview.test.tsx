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
    // Kachel druckte, mit Status 200).
    const { container: hell } = render(<WeatherRadarPreview {...BASIS} scheme="light" />);
    expect(hell.querySelector("img")?.getAttribute("src")).toContain("graylight");
    cleanup();
    const { container: dunkel } = render(<WeatherRadarPreview {...BASIS} scheme="dark" />);
    expect(dunkel.querySelector("img")?.getAttribute("src")).toContain("graydark");
  });

  describe("Alternativtext der Kacheln", () => {
    // 03.10.2026: die neun Kacheln trugen `alt=""`. Bing Webmasters zaehlt das als FEHLENDES
    // Attribut ("The <img> tag does not have an ALT attribute defined") — dieselbe Eigenheit,
    // die am 17.09. fuer die Flaggen abgestellt wurde. Gemessen: 144 solche Bilder auf 16 von
    // 149 Seiten, und zwar genau auf den Ortsseiten, an denen es gerade REGNET: das Modul ist
    // serverseitig gegated, also wandert der Befund mit dem Wetter und ist mit einer Sonde
    // gegen Produktion nicht zuverlaessig zu finden. Darum steht er hier.
    it("gibt JEDER Kachel einen nicht leeren Text", () => {
      const { container } = render(<WeatherRadarPreview {...BASIS} />);
      const imgs = [...container.querySelectorAll("img")];
      expect(imgs.length).toBe(9);
      for (const img of imgs) {
        expect(img.getAttribute("alt")).toBeTruthy();
        expect(img.getAttribute("alt")?.trim()).not.toBe("");
      }
    });

    it("nennt darin den Ort und die Lage, nicht den Dateinamen", () => {
      // §39: "View of Marburg, Germany", nicht "weather background image123". Beide Teile
      // kommen aus Props, die fertig lokalisiert hereinkommen — damit ist der Text in allen
      // 34 Sprachen richtig, ohne einen neuen Schluessel.
      const { container } = render(<WeatherRadarPreview {...BASIS} />);
      const alt = container.querySelector("img")?.getAttribute("alt");
      expect(alt).toContain("Marburg");
      expect(alt).toContain("Niederschlag");
      // EHRLICH (§52): die Vorschau traegt kein Radarbild, also behauptet der Text keines.
      expect(alt).not.toMatch(/radar/i);
    });

    it("bleibt fuer Vorleseprogramme stumm — der Text ist fuer Bing, nicht fuer sie", () => {
      // Die Umschliessung traegt `aria-hidden`, der Link daneben den echten Namen. Ohne das
      // waere der Preis fuer die Suchmaschine neun Ansagen "Niederschlag — Marburg".
      const { container } = render(<WeatherRadarPreview {...BASIS} />);
      const kachel = container.querySelector("img")!;
      expect(kachel.closest("[aria-hidden]")).not.toBeNull();
    });

    it("nimmt den Text als Prop, wie jede andere Zeile dieses Bauteils", () => {
      const { container } = render(<WeatherRadarPreview {...BASIS} tileAlt="Kartenausschnitt um Marburg" />);
      for (const img of container.querySelectorAll("img")) {
        expect(img.getAttribute("alt")).toBe("Kartenausschnitt um Marburg");
      }
    });
  });

  describe("Kartennachweis", () => {
    // Der Nachweis muss den Anbieter nennen, der WIRKLICH liefert. Nach dem Wechsel auf Esri
    // stand hier weiter CARTO; die Teilkorrektur nannte dann Esri, aber nicht die
    // Datenlieferanten, die Esri ausdruecklich verlangt ("display the names of all data source
    // providers"). Genau diese Liste prueft der Test — Wort fuer Wort aus dem `copyrightText`
    // des Dienstes, siehe lib/map-attribution.ts.
    it("nennt Esri, seine Datenlieferanten und die Esri-Nennung", () => {
      const { container } = render(<WeatherRadarPreview {...BASIS} scheme="light" />);
      expect(container.textContent).toContain(
        "Esri, HERE, Garmin, © OpenStreetMap contributors, and the GIS user community · Powered by Esri",
      );
      // Und nicht mehr den Anbieter, dessen Kacheln die Seite nicht ausliefert.
      expect(container.textContent).not.toMatch(/CARTO/i);
    });

    it("liegt UNTER der Kachel und verdeckt damit weder Karte noch Ortsnamen", () => {
      // Die geforderte Liste ist viermal so lang wie die alte Zeile. Ueber der Kachel (absolut,
      // bottom-3 end-4) waere sie auf einem Telefon in mehreren Zeilen ueber die Karte und in
      // den Ortsnamen gelaufen — Esri verlangt das Gegenteil ("must not be covered or
      // obstructed"). Die Probe: der Nachweis steht ausserhalb des Kartenlinks und nicht
      // absolut positioniert.
      const { container } = render(<WeatherRadarPreview {...BASIS} />);
      const zeile = [...container.querySelectorAll("p")].find((el) => el.textContent?.includes("Powered by Esri"));
      expect(zeile).toBeInTheDocument();
      expect(zeile!.closest("a")).toBeNull();
      expect(zeile!.className).not.toMatch(/\babsolute\b/);
    });

    it("nimmt den Nachweis als Prop, damit er lokalisierbar bleibt", () => {
      // Heute schreibt Esri keine Formulierung in der Seitensprache vor, darum ist die Vorgabe
      // sprachinvariant. Der Weg dorthin muss aber offen sein — sonst steckt die Zeile wieder
      // im JSX, wie die falsche es tat.
      render(<WeatherRadarPreview {...BASIS} tileCredit="Kacheln: Esri und andere" />);
      expect(screen.getByText("Kacheln: Esri und andere")).toBeInTheDocument();
    });
  });
});
