import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("framer-motion", () => ({
  m: new Proxy({}, { get: () => (props: { children?: unknown }) => (props.children ?? null) }),
  useReducedMotion: () => true,
}));

const { RecordsRanking } = await import("./RecordsRanking");

const rows = [
  { city: "Madrid", cc: "es", cond: "Clear", temp: 34, tempLabel: "34°", href: "/weather/es/madrid", rankLabel: "1" },
  { city: "Seville", cc: "es", cond: "Sunny", temp: 33, tempLabel: "33°", href: "/weather/es/seville", rankLabel: "2" },
];

describe("RecordsRanking", () => {
  it("renders every ranked city as a crawlable link with its value (data is real text, not just bars)", () => {
    const html = renderToStaticMarkup(<RecordsRanking rows={rows} min={33} max={34} ariaLabel="Hottest" />);
    expect(html).toContain("Madrid");
    expect(html).toContain("34°");
    expect(html).toContain('href="/weather/es/madrid"');
    expect(html).toContain("Seville");
    expect(html).toContain("33°");
    expect(html).toContain(">1<"); // rank label
  });

  it("uses an ordered list for the ranking", () => {
    const html = renderToStaticMarkup(<RecordsRanking rows={rows} min={33} max={34} ariaLabel="Hottest" />);
    expect(html).toContain("<ol");
    expect(html).toContain('aria-label="Hottest"');
  });
});
