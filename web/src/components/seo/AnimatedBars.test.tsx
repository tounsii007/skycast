// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

// framer-motion's `m` needs a LazyMotion provider in the real tree; the bar
// growth animation is irrelevant here, so render it as a plain div.
vi.mock("framer-motion", () => ({
  m: new Proxy({}, { get: () => (p: Record<string, unknown>) => <div {...p} /> }),
  useReducedMotion: () => true,
}));
vi.mock("@/components/ui/chart-tooltip", () => ({
  HoverTip: ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <div className={className}>{children}</div>
  ),
}));

const { AnimatedBars } = await import("./AnimatedBars");

afterEach(cleanup);

const mk = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ label: `M${i + 1}`, value: 40 + i, color: "#0af" }));

describe("AnimatedBars inline unit", () => {
  // Regression guard for the Android fix: the per-bar unit made 12 monthly bars
  // overflow a 412px phone (min-width:auto stops flex items shrinking below their
  // label), which clipped Nov+Dec away entirely. Hiding it must stay PHONE-ONLY —
  // an unconditional drop would silently change tablet and desktop too.
  it("keeps the unit visible from sm up when there are many bars", () => {
    const { container } = render(<AnimatedBars bars={mk(12)} unit="mm" />);
    const unitSpans = [...container.querySelectorAll("span span")].filter((s) => s.textContent === "mm");
    expect(unitSpans.length).toBe(12);
    for (const s of unitSpans) expect(s.className).toBe("hidden sm:inline");
  });

  it("shows the unit at every width when the bars are few", () => {
    const { container } = render(<AnimatedBars bars={mk(7)} unit=" cm" />);
    const unitSpans = [...container.querySelectorAll("span span")].filter((s) => s.textContent === " cm");
    expect(unitSpans.length).toBe(7);
    for (const s of unitSpans) expect(s.className).toBe("");
  });

  it("lets bars shrink below their label so none fall off the card", () => {
    const { container } = render(<AnimatedBars bars={mk(12)} unit="mm" />);
    // min-w-0 on the flex child is what actually prevents the overflow; truncate
    // keeps a long label from re-inflating it.
    const cells = container.querySelectorAll(".min-w-0");
    expect(cells.length).toBe(12);
    expect(container.querySelectorAll(".truncate").length).toBeGreaterThanOrEqual(12);
  });

  it("omits the unit wrapper entirely when no unit is given", () => {
    const { container } = render(<AnimatedBars bars={mk(12)} tipUnit="µg/m³" />);
    expect(container.querySelectorAll("span span").length).toBe(0);
  });

  // Der Ruhezustand: jeder Wert null. Das ist kein Diagramm, sondern eine Lage — eine Skiseite
  // im Sommer, ein Monat ohne Niederschlag. In voller Hoehe gezeichnet sind das sieben leere
  // graue Kaesten, die wie ein Ladefehler aussehen. Geprueft wird die SPUR (`bg-veil`), nicht
  // die Balkenhoehe: die ist in jsdom ohnehin 0, auch wenn alles stimmt.
  describe("Ruhezustand bei lauter Nullen", () => {
    const nullen = (n: number) =>
      Array.from({ length: n }, (_, i) => ({ label: `T${i}`, value: 0, color: "#09f" }));

    it("laesst die Spuren weg", () => {
      const { container } = render(<AnimatedBars bars={nullen(7)} unit=" cm" />);
      expect(container.querySelectorAll(".bg-veil").length).toBe(0);
    });

    it("behaelt die Beschriftungen, damit die Zeitachse lesbar bleibt", () => {
      const { container } = render(<AnimatedBars bars={nullen(7)} unit=" cm" />);
      expect(container.textContent).toContain("T0");
      expect(container.textContent).toContain("T6");
    });

    it("zeichnet die Spuren weiterhin, sobald EIN Wert ungleich null ist", () => {
      const eins = [...nullen(6), { label: "T6", value: 3, color: "#09f" }];
      const { container } = render(<AnimatedBars bars={eins} unit=" cm" />);
      expect(container.querySelectorAll(".bg-veil").length).toBe(7);
    });

    it("bleibt bei einer leeren Reihe ohne Ruhezustand", () => {
      // `every` auf einer leeren Liste ist true — ohne die Laengenpruefung waere eine Reihe
      // ganz ohne Daten faelschlich ein „Ruhezustand" und nicht schlicht nichts.
      const { container } = render(<AnimatedBars bars={[]} />);
      expect(container.querySelectorAll(".bg-veil").length).toBe(0);
      expect(container.textContent).toBe("");
    });
  });
});
