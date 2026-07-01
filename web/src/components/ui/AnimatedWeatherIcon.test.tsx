import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { AnimatedWeatherIcon } from "./AnimatedWeatherIcon";

// Render framer-motion elements as their plain SVG tags so we can assert the
// static structure (which animated pieces are present per weather state). The
// motion-only props are stripped so they don't leak into the markup.
vi.mock("framer-motion", async () => {
  const { createElement } = await import("react");
  const STRIP = new Set([
    "animate", "initial", "transition", "exit", "variants",
    "whileHover", "whileTap", "whileInView", "drag", "layout",
  ]);
  const make = (tag: string) =>
    function Motion(props: Record<string, unknown>) {
      const clean: Record<string, unknown> = {};
      for (const k in props) if (!STRIP.has(k)) clean[k] = props[k];
      return createElement(tag, clean);
    };
  return {
    motion: new Proxy({}, { get: (_t, tag: string) => make(tag) }),
    // `m` is framer-motion's lightweight LazyMotion API (components import `m as motion`).
    m: new Proxy({}, { get: (_t, tag: string) => make(tag) }),
    AnimatePresence: ({ children }: { children: unknown }) => children,
    MotionConfig: ({ children }: { children: unknown }) => children,
  };
});

const html = (props: Parameters<typeof AnimatedWeatherIcon>[0]) =>
  renderToStaticMarkup(<AnimatedWeatherIcon {...props} />);

// Distinctive colours/markers used by each animated piece.
const SUN_RAY = "#ffd874";
const SUN_HOT = "#ff7a36";
const MOON = "#dfe7ff";
const RAIN = "#74bbff";
const SNOW = "#dcebff";
const WIND = "#bcd6ff";
const BOLT = "M33 43"; // lightning path

describe("AnimatedWeatherIcon shows the right animation per weather state", () => {
  it("always renders a 64×64 svg", () => {
    expect(html({ code: 0 })).toContain('viewBox="0 0 64 64"');
  });

  it("exposes an accessible label (role=img + aria-label + <title>) when labelled", () => {
    const m = html({ code: 3, label: "Cloudy" });
    expect(m).toContain('role="img"');
    expect(m).toContain('aria-label="Cloudy"');
    expect(m).toContain("<title>Cloudy</title>");
  });

  it("is decorative (aria-hidden, no unnamed img role) when no label is given", () => {
    const m = html({ code: 3 });
    expect(m).toContain('aria-hidden="true"');
    expect(m).not.toContain('role="img"');
    expect(m).not.toContain("<title>");
  });

  it("clear day → animated sun (rays), no precipitation", () => {
    const m = html({ code: 0, isDay: true, temp: 18 });
    expect(m).toContain(SUN_RAY);
    expect(m).not.toContain(RAIN);
    expect(m).not.toContain(SNOW);
  });

  it("clear day & hot (≥30°) → hot sun", () => {
    const m = html({ code: 0, isDay: true, temp: 34 });
    expect(m).toContain(SUN_HOT);
  });

  it("clear night → moon + stars, no sun rays", () => {
    const m = html({ code: 0, isDay: false, temp: 12 });
    expect(m).toContain(MOON);
    expect(m).not.toContain(SUN_RAY);
  });

  it("rain → falling rain drops", () => {
    expect(html({ code: 61 })).toContain(RAIN);
  });

  it("drizzle → light rain", () => {
    expect(html({ code: 51 })).toContain(RAIN);
  });

  it("snow → falling snowflakes", () => {
    const m = html({ code: 71 });
    expect(m).toContain(SNOW);
    expect(m).not.toContain(RAIN);
  });

  it("thunder → lightning bolt + rain", () => {
    const m = html({ code: 95 });
    expect(m).toContain(BOLT);
    expect(m).toContain(RAIN);
  });

  it("fog → drifting fog lines", () => {
    expect(html({ code: 45 })).toContain("currentColor");
  });

  it("cloudy → clouds only (no sun rays / rain)", () => {
    const m = html({ code: 3 });
    expect(m).toContain("url(#"); // gradient-filled cloud
    expect(m).not.toContain(SUN_RAY);
    expect(m).not.toContain(RAIN);
  });

  it("windy → wind streak overlay", () => {
    const calm = html({ code: 3, windSpeed: 5 });
    const windy = html({ code: 3, windSpeed: 42 });
    expect(calm).not.toContain(WIND);
    expect(windy).toContain(WIND);
  });
});
