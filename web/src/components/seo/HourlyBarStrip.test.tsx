import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { HourlyBarStrip, tooltipAnchor, type HourBar } from "./HourlyBarStrip";

// The 24-hour AQI / pollen strip. Two things it failed at before v1.26.63: on a phone no hour could
// be read (per-bar mouseenter, ~12 px bars), and the first/last hour's chip hung half off the card.
// The pointer scrub is browser behaviour; what is pinned here is the geometry and the markup
// contract the scrub and the keyboard rely on.
const bars: HourBar[] = Array.from({ length: 24 }, (_, i) => ({
  t: `2026-09-15T${String(i).padStart(2, "0")}:00`,
  pct: 20 + i,
  color: "#4ea24e",
  label: `${String(i).padStart(2, "0")}:00 · US AQI ${30 + i}`,
}));

describe("tooltipAnchor", () => {
  it("pins the chip to the left edge for the first hours", () => {
    expect(tooltipAnchor(0, 24)).toEqual({ side: "left", pct: 0 });
    expect(tooltipAnchor(3, 24)).toEqual({ side: "left", pct: 12.5 });
  });

  it("pins it to the right edge for the last hours, measured from the right", () => {
    expect(tooltipAnchor(23, 24)).toEqual({ side: "right", pct: 0 });
    expect(tooltipAnchor(20, 24).side).toBe("right");
  });

  it("centres it on the bar in between", () => {
    const a = tooltipAnchor(12, 24);
    expect(a.side).toBe("center");
    expect(a.pct).toBeCloseTo(52.08, 1);
  });

  it("never leaves the strip for any bar count", () => {
    for (const count of [2, 3, 7, 24, 48]) {
      for (let i = 0; i < count; i++) {
        const { pct } = tooltipAnchor(i, count);
        expect(pct).toBeGreaterThanOrEqual(0);
        expect(pct).toBeLessThanOrEqual(100);
      }
    }
  });
});

describe("HourlyBarStrip markup", () => {
  const html = renderToStaticMarkup(<HourlyBarStrip heading="Nächste 24 Stunden" bars={bars} />);

  it("is one scrub surface that keeps vertical page scrolling", () => {
    expect(html).toMatch(/role="group" aria-label="Nächste 24 Stunden" class="[^"]*touch-pan-y/);
  });

  it("gives the keyboard exactly one tab stop (roving tabindex)", () => {
    expect((html.match(/tabindex="0"/g) || []).length).toBe(1);
    expect((html.match(/tabindex="-1"/g) || []).length).toBe(23);
  });

  it("keeps every hour's value readable by a screen reader", () => {
    expect((html.match(/aria-label="\d\d:00 · US AQI \d+"/g) || []).length).toBe(24);
  });

  it("shows a focus ring instead of hiding focus", () => {
    expect(html).toContain("focus-visible:ring-2");
  });

  it("renders nothing for fewer than two bars", () => {
    expect(renderToStaticMarkup(<HourlyBarStrip heading="x" bars={bars.slice(0, 1)} />)).toBe("");
  });
});

describe("HourlyBarStrip — Schwellenlinien und Jetzt-Marker", () => {
  const withRefs = (pct: number) =>
    renderToStaticMarkup(
      <HourlyBarStrip heading="AQI" bars={bars} markFirst refs={[{ pct, label: "100", color: "#f00" }]} />,
    );

  it("zeichnet eine Schwelle, die im Feld liegt", () => {
    const html = withRefs(50);
    expect(html).toContain(">100<");
    expect(html).toContain("bottom:2rem");
  });

  it("laesst eine Schwelle unter dem Boden oder ueber der Decke weg", () => {
    expect(withRefs(2)).not.toContain(">100<");
    expect(withRefs(140)).not.toContain(">100<");
  });

  it("hebt die aktuelle Stunde hervor — und nur sie", () => {
    const html = withRefs(50);
    expect((html.match(/ring-1 ring-ink\/30/g) || []).length).toBe(1);
  });

  it("bleibt ohne die neuen Angaben genau wie vorher", () => {
    const plain = renderToStaticMarkup(<HourlyBarStrip heading="AQI" bars={bars} />);
    expect(plain).not.toContain("ring-1 ring-ink/30");
    expect(plain).not.toContain("bottom:");
  });
});

describe("HourlyBarStrip — Zeitfenster und Zeitpunkte auf der Achse", () => {
  const html = renderToStaticMarkup(
    <HourlyBarStrip
      heading="Pollen"
      bars={bars}
      spans={[{ from: 2, to: 5, color: "#f00", label: "Höchste Belastung: 13:00–16:00" }]}
      marks={[{ index: 8, color: "#0af", label: "Regenentlastung: ab 19:00" }]}
    />,
  );

  it("legt das Band ueber genau die Stunden, die es meint", () => {
    // 24 Balken: Start bei 2/24, Breite 4/24.
    expect(html).toContain("left:8.333333333333332%");
    expect(html).toContain("width:16.666666666666664%");
  });

  it("setzt den Zeitpunkt in die Mitte seiner Stunde", () => {
    expect(html).toContain("left:35.41666666666667%");
  });

  it("spricht beides aus, statt es nur zu zeichnen", () => {
    expect(html).toContain("Höchste Belastung: 13:00–16:00. Regenentlastung: ab 19:00");
  });

  it("zeichnet die Achsenzeile gar nicht, wenn es nichts zu zeigen gibt", () => {
    const plain = renderToStaticMarkup(<HourlyBarStrip heading="Pollen" bars={bars} />);
    expect(plain).not.toContain("sr-only");
  });
});
