// @vitest-environment jsdom
import { render, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect } from "vitest";
import { CompassDial, RingGauge, ScaleBar, UV_GRADIENT } from "./MetricViz";

afterEach(cleanup);

// Render-smoke for the reusable per-metric viz primitives (home weather cards). They
// are decorative (aria-hidden) inline SVG/CSS — must mount without crashing and keep
// their structure + a11y so screen readers skip them and the value text carries meaning.

describe("CompassDial", () => {
  it("renders a decorative SVG with a coloured arrow", () => {
    const { container } = render(<CompassDial dir={210} color="#4cc9ff" />);
    const svg = container.querySelector("svg");
    expect(svg).not.toBeNull();
    expect(svg!.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector('path[fill="#4cc9ff"]')).not.toBeNull();
  });
});

describe("RingGauge", () => {
  it("renders the progress ring and the optional centre label", () => {
    const { container, getByText } = render(<RingGauge value={62} max={100} color="#8b7bff" label="62" />);
    const svg = container.querySelector("svg");
    expect(svg).not.toBeNull();
    expect(svg!.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelectorAll("circle").length).toBeGreaterThanOrEqual(2); // track + arc
    expect(getByText("62")).toBeTruthy();
  });

  it("mounts without a label and survives out-of-range values", () => {
    const { container } = render(<RingGauge value={999} max={100} color="#8b7bff" />);
    expect(container.querySelector("svg")).not.toBeNull();
  });
});

describe("ScaleBar", () => {
  it("renders a single-colour fill track with a marker", () => {
    const { container } = render(<ScaleBar frac={0.5} color="#38e08a" />);
    const track = container.firstChild as HTMLElement;
    expect(track.getAttribute("aria-hidden")).toBe("true");
    // A marker span is always present.
    expect(container.querySelector("span")).not.toBeNull();
  });

  it("uses a gradient track (UV ramp) when given a gradient", () => {
    const { container } = render(<ScaleBar frac={0.3} color="#fff" gradient={UV_GRADIENT} />);
    const track = container.firstChild as HTMLElement;
    expect(track.getAttribute("style") ?? "").toContain("linear-gradient");
  });
});
