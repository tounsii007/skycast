import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("framer-motion", () => ({
  m: new Proxy({}, { get: () => (props: { children?: unknown }) => (props.children ?? null) }),
  useReducedMotion: () => true,
}));
vi.mock("@/components/ui/Flag", () => ({ Flag: () => null }));

const { ElevationRanking } = await import("./ElevationRanking");

const rows = [
  { name: "Mount Everest", cc: "NP", elevM: 8849, elevLabel: "8849 m", href: "/mountains/everest", rankLabel: "1" },
  { name: "K2", cc: "PK", elevM: 8611, elevLabel: "8611 m", href: "/mountains/k2", rankLabel: "2" },
];

describe("ElevationRanking", () => {
  it("renders each peak as a crawlable link with its elevation label", () => {
    const html = renderToStaticMarkup(<ElevationRanking rows={rows} max={8849} ariaLabel="Highest summits" />);
    expect(html).toContain("Mount Everest");
    expect(html).toContain("8849 m");
    expect(html).toContain('href="/mountains/everest"');
    expect(html).toContain("K2");
    expect(html).toContain("8611 m");
    expect(html).toContain("<ol");
    expect(html).toContain('aria-label="Highest summits"');
  });
});
