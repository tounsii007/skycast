// @vitest-environment jsdom
import { render, cleanup } from "@testing-library/react";
import { afterEach, describe, it, expect } from "vitest";
import { Sparkline } from "./Sparkline";

afterEach(cleanup);

const d = (p: Element | null) => p?.getAttribute("d") ?? "";

describe("Sparkline", () => {
  it("renders nothing for an empty series", () => {
    const { container } = render(<Sparkline values={[]} />);
    expect(container.querySelector("svg")).toBeNull();
  });

  it("draws a smooth (cubic-bézier) line for a multi-point series", () => {
    const { container } = render(<Sparkline values={[1, 5, 3, 8, 4]} />);
    const paths = [...container.querySelectorAll("path")];
    expect(paths.length).toBeGreaterThan(0);
    expect(paths.some((p) => d(p).includes("C"))).toBe(true); // bezier, not zig-zag L's
  });

  it("renders the area fill by default and drops it when fill=false", () => {
    const withFill = render(<Sparkline values={[2, 4, 6]} />);
    expect([...withFill.container.querySelectorAll("path")].some((p) => (p.getAttribute("fill") ?? "").startsWith("url("))).toBe(true);
    withFill.unmount();
    const noFill = render(<Sparkline values={[2, 4, 6]} fill={false} />);
    expect([...noFill.container.querySelectorAll("path")].some((p) => (p.getAttribute("fill") ?? "").startsWith("url("))).toBe(false);
  });

  it("shows endpoint markers by default and none when dot+live are off", () => {
    const on = render(<Sparkline values={[1, 2, 3]} />);
    expect(on.container.querySelectorAll("span").length).toBeGreaterThan(0);
    on.unmount();
    const off = render(<Sparkline values={[1, 2, 3]} dot={false} live={false} />);
    expect(off.container.querySelectorAll("span").length).toBe(0);
  });

  it("becomes an interactive (crosshair) container only when interactive", () => {
    const plain = render(<Sparkline values={[1, 2, 3]} />);
    expect(plain.container.querySelector(".cursor-crosshair")).toBeNull();
    plain.unmount();
    const scrub = render(<Sparkline values={[1, 2, 3]} interactive />);
    expect(scrub.container.querySelector(".cursor-crosshair")).not.toBeNull();
  });
});
