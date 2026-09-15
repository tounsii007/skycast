// @vitest-environment jsdom
import { render, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import { InfoTip } from "./InfoTip";

// The bubble (224 px, opacity 0 but laid out) is nudged inside the page on mount. jsdom has no
// layout, so the boxes are stubbed: the page box and the unshifted bubble box.
function stubLayout(page: { left: number; width: number }, bubble: { left: number; width: number }) {
  const rect = (left: number, width: number) =>
    ({ left, right: left + width, width, x: left, top: 0, y: 0, bottom: 20, height: 20, toJSON() {} }) as DOMRect;
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    if (this === document.documentElement) return rect(page.left, page.width);
    if (this.getAttribute("role") === "tooltip") return rect(bubble.left, bubble.width);
    return rect(0, 0);
  });
  Object.defineProperty(document.documentElement, "clientWidth", { configurable: true, get: () => page.width });
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  delete (document.documentElement as { clientWidth?: number }).clientWidth;
});

const shiftOf = (c: HTMLElement) => (c.querySelector('[role="tooltip"]') as HTMLElement).style.marginLeft;

describe("InfoTip keeps its bubble inside the page", () => {
  it("leaves a bubble that fits alone (no style attribute, SSR and client agree)", () => {
    stubLayout({ left: 0, width: 390 }, { left: 80, width: 224 });
    expect(shiftOf(render(<InfoTip label="x" />).container)).toBe("");
  });

  it("pulls a bubble back from the right edge", () => {
    stubLayout({ left: 0, width: 390 }, { left: 300, width: 224 });
    expect(shiftOf(render(<InfoTip label="x" />).container)).toBe(`${390 - 8 - 524}px`);
  });

  it("measures against the PAGE box when an RTL overflow has widened the viewport", () => {
    // /ar/beach-weather/<spot> on a phone, 15.09.2026: the bubbles sat 48 px left of the page, the
    // layout viewport grew to swallow them, so the page box started at client x = 48 and the
    // bubble at 0. The old test (left < 8) moved it 8 px and the page stayed 438 px wide.
    stubLayout({ left: 48, width: 390 }, { left: 0, width: 224 });
    expect(shiftOf(render(<InfoTip label="x" />).container)).toBe("56px");
  });
});
