import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("framer-motion", () => ({
  m: new Proxy({}, { get: () => (props: { children?: unknown }) => (props.children ?? null) }),
  useReducedMotion: () => true,
}));

const { WarmingStripes } = await import("./WarmingStripes");

const stripes = [
  { year: 2000, value: 9.1 },
  { year: 2001, value: 9.8 },
  { year: 2002, value: 10.4 },
];

describe("WarmingStripes", () => {
  it("exposes the per-year annual means as an sr-only table", () => {
    const html = renderToStaticMarkup(<WarmingStripes stripes={stripes} ariaLabel="Warming trend" firstLabel="2000" lastLabel="2002" />);
    expect(html).toContain("sr-only");
    expect(html).toContain("<caption>Warming trend</caption>");
    expect(html).toContain(">2000</th>");
    expect(html).toContain("9.1 °C");
    expect(html).toContain(">2002</th>");
    expect(html).toContain("10.4 °C");
  });

  it("labels the visual stripe band as a single role=img", () => {
    const html = renderToStaticMarkup(<WarmingStripes stripes={stripes} ariaLabel="Warming trend" firstLabel="2000" lastLabel="2002" />);
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Warming trend"');
  });
});
