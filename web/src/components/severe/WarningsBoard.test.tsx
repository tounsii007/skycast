import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("framer-motion", () => ({
  m: new Proxy({}, { get: () => (props: { children?: unknown }) => (props.children ?? null) }),
  useReducedMotion: () => true,
}));

const { WarningsBoard } = await import("./WarningsBoard");

const groups = [
  {
    key: "warning",
    label: "Warnings",
    color: "#f00",
    countLabel: "2",
    items: [
      { id: "a", icon: "🥵", title: "High-temperature Warning", area: "Campania" },
      { id: "b", icon: "🌊", title: "Coastal Event Warning", area: "Sicily" },
    ],
  },
];
const counts = [{ key: "warning", label: "Warnings", color: "#f00", n: 2, nLabel: "2" }];

describe("WarningsBoard", () => {
  it("renders the status pill + accented warning cards with titles and areas", () => {
    const html = renderToStaticMarkup(
      <WarningsBoard clear={false} statusColor="#f00" statusIcon="⚠️" statusTitle="Warnings" statusDesc="2 active warnings for Italy" total={2} counts={counts} groups={groups} />,
    );
    expect(html).toContain("Warnings");
    expect(html).toContain("2 active warnings for Italy");
    expect(html).toContain("High-temperature Warning");
    expect(html).toContain("Campania");
    expect(html).toContain("Coastal Event Warning");
  });

  it("renders the all-clear state without any warning group", () => {
    const html = renderToStaticMarkup(
      <WarningsBoard clear statusColor="#0a0" statusIcon="✅" statusTitle="No active warnings" statusDesc="All clear in Luxembourg" total={0} counts={[]} groups={[]} />,
    );
    expect(html).toContain("No active warnings");
    expect(html).toContain("All clear in Luxembourg");
    expect(html).not.toContain("High-temperature Warning");
  });
});
