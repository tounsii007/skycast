// @vitest-environment jsdom
import { render, cleanup, act } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";

// useReducedMotion() reads the prefers-reduced-motion media query, not MotionConfig
// — and jsdom has no matchMedia — so we mock the hook with a hoisted toggle.
const motion = vi.hoisted(() => ({ reduced: false }));
vi.mock("framer-motion", async (importOriginal) => ({
  ...(await importOriginal<typeof import("framer-motion")>()),
  useReducedMotion: () => motion.reduced,
}));

import { CountUp } from "./CountUp";

afterEach(cleanup);

describe("CountUp", () => {
  it("renders the final value immediately under reduced motion (no animation)", () => {
    motion.reduced = true;
    const { container } = render(<CountUp value={42} format={(n) => `${Math.round(n)} u`} />);
    expect(container.textContent).toBe("42 u");
  });

  it("applies the caller's formatter (locale/units stay the caller's job)", () => {
    motion.reduced = true;
    const { container } = render(<CountUp value={5.7} format={(n) => `${n.toFixed(1)} kWh`} />);
    expect(container.textContent).toBe("5.7 kWh");
  });

  it("animates from zero up to the value when motion is allowed", () => {
    motion.reduced = false;
    // Drive rAF + the clock deterministically (real timers can be corrupted by
    // fake-timer leakage from other files in the full run).
    let t = 1000;
    vi.spyOn(performance, "now").mockImplementation(() => t);
    const frames: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => (frames.push(cb), frames.length));
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

    const { container } = render(<CountUp value={50} duration={0.06} format={(n) => `${Math.round(n)}`} />);
    expect(container.textContent).toBe("0"); // first paint starts at zero

    t = 1000 + 100; // jump past the 60 ms tween
    act(() => { while (frames.length) frames.shift()!(t); });
    expect(container.textContent).toBe("50");

    vi.restoreAllMocks();
  });
});
