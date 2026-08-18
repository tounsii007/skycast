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
});
