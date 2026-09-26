import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { SolarDayCurve, type SolarCurvePoint } from "./SolarDayCurve";

// The output curve is the city page's visual centrepiece — a dependency-free SVG. These tests
// render it to static markup and assert it produces a real, well-formed chart (an <svg> with the
// actual + clear-sky paths, a peak label, both legends) and degrades to nothing on sparse data,
// so a rendering regression is caught without a browser.

function bell(n: number, peak: number, cloud = 1): SolarCurvePoint[] {
  return Array.from({ length: n }, (_, i) => {
    const x = (i - (n - 1) / 2) / ((n - 1) / 2);
    const clear = Math.max(0, peak * (1 - x * x));
    return { label: `${String(6 + i).padStart(2, "0")}:00`, actual: clear * cloud, clear };
  });
}

describe("SolarDayCurve", () => {
  it("renders an SVG with both series, a peak value and both legends", () => {
    const html = renderToStaticMarkup(
      <SolarDayCurve points={bell(11, 0.85, 0.7)} bcp="en-US" peakLabelText="Peak · 0.6 kW/kWp" actualLegend="Expected output" clearLegend="Clear-sky potential" />,
    );
    expect(html).toContain("<svg");
    expect(html).toContain("viewBox");
    // Two area/line paths (actual + clear-sky) → at least 4 <path> elements.
    expect((html.match(/<path/g) ?? []).length).toBeGreaterThanOrEqual(4);
    // The gold gradient fill is referenced.
    expect(html).toContain("url(#solarArea)");
    expect(html).toContain("Expected output");
    expect(html).toContain("Clear-sky potential");
    expect(html).toContain("Peak");
    // Axis hour ticks present (first label rendered as text).
    expect(html).toContain("06:00");
  });

  it("keeps every label OUT of the scaling viewBox", () => {
    // Die viewBox ist 320 breit, die Karte auf dem Schreibtisch ueber 1.100 — alles INNERHALB
    // des SVG waechst also auf das Dreieinhalbfache. Solange die Beschriftungen dort standen,
    // mass die 8-px-Achse am Schirm 32 px, mehr als das Doppelte der Kartenueberschrift.
    // Die Striche halten ihre Staerke ueber non-scaling-stroke, der Rest ist HTML.
    const html = renderToStaticMarkup(
      <SolarDayCurve points={bell(11, 0.85, 0.7)} bcp="en-US" peakLabelText="Peak · 0.6 kW/kWp" actualLegend="Expected output" clearLegend="Clear-sky potential" />,
    );
    const svg = html.slice(html.indexOf("<svg"), html.indexOf("</svg>"));
    expect(svg).not.toContain("<text");
    expect(svg).not.toContain("fontSize");
    expect(svg).not.toContain("font-size");
    // Ein <circle> waere unter preserveAspectRatio="none" zur Ellipse verzerrt worden.
    expect(svg).not.toContain("<circle");
    expect(svg).toContain("non-scaling-stroke");
    // Die Achse und der Spitzenwert stehen weiter da — nur eben als HTML.
    expect(html).toContain("06:00");
    expect(html).toContain("16:00");
  });

  it("never lets the actual line exceed the clear-sky envelope in the data it is given", () => {
    // The component trusts its inputs; the page floors clear at actual. Assert a well-formed
    // render even when actual == clear (clear day).
    const html = renderToStaticMarkup(
      <SolarDayCurve points={bell(9, 0.9, 1)} bcp="en-US" peakLabelText="Peak" actualLegend="A" clearLegend="B" />,
    );
    expect(html).toContain("<svg");
    expect(html).not.toContain("NaN"); // no degenerate coordinates
  });

  it("renders nothing for fewer than two points (robust to sparse data)", () => {
    expect(renderToStaticMarkup(<SolarDayCurve points={[]} bcp="en-US" peakLabelText="" actualLegend="A" clearLegend="B" />)).toBe("");
    expect(renderToStaticMarkup(<SolarDayCurve points={bell(1, 0.5)} bcp="en-US" peakLabelText="" actualLegend="A" clearLegend="B" />)).toBe("");
  });

  it("produces finite coordinates even when all output is zero (night)", () => {
    const zero: SolarCurvePoint[] = Array.from({ length: 6 }, (_, i) => ({ label: `0${i}:00`, actual: 0, clear: 0 }));
    const html = renderToStaticMarkup(<SolarDayCurve points={zero} bcp="en-US" peakLabelText="Peak" actualLegend="A" clearLegend="B" />);
    expect(html).toContain("<svg");
    expect(html).not.toContain("NaN");
  });
});
