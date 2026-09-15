import { describe, it, expect, vi } from "vitest";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SunArc } from "./seo/SunArc";
import { WindRose as AirportWindRose } from "./seo/WindRose";
import { WindRose } from "./ui/WindRose";
import { AnimatedWeatherIcon } from "./ui/AnimatedWeatherIcon";
import { OktoberfestScene } from "./seo/OktoberfestScene";
import { EventScene } from "./seo/EventScene";

// Every hydrating SVG that places points with Math.sin / Math.cos while rendering. Node and the
// browser disagree in the last bit for ~3 % of sin/cos inputs (lib/svg-coord.ts) and React
// compares the serialised attribute on hydration — the airport sun arc logged exactly that on
// 15.09.2026. So each must render the SAME markup when every sin/cos result is one ulp off in
// either direction, as the browser's may be. (Metrics' dials need the dashboard contexts and the
// FlugwetterView / SevereView compasses their full views; they use the same svgCoord.)

// framer-motion as plain tags with the motion-only props stripped, as in AnimatedWeatherIcon.test.
vi.mock("framer-motion", async () => {
  const { createElement } = await import("react");
  const STRIP = new Set(["animate", "initial", "transition", "exit", "variants", "whileHover", "whileTap", "whileInView", "drag", "layout"]);
  const make = (tag: string) =>
    function Motion(props: Record<string, unknown>) {
      const clean: Record<string, unknown> = {};
      for (const k in props) if (!STRIP.has(k)) clean[k] = props[k];
      return createElement(tag, clean);
    };
  return {
    m: new Proxy({}, { get: (_t, tag: string) => make(tag) }),
    motion: new Proxy({}, { get: (_t, tag: string) => make(tag) }),
    AnimatePresence: ({ children }: { children: unknown }) => children,
    MotionConfig: ({ children }: { children: unknown }) => children,
    useReducedMotion: () => false,
  };
});

/** x moved one ulp away from (dir 1) or towards (dir -1) zero. */
function ulpStep(x: number, dir: 1 | -1): number {
  if (x === 0 || !Number.isFinite(x)) return x;
  const v = new DataView(new ArrayBuffer(8));
  v.setFloat64(0, x);
  v.setBigUint64(0, v.getBigUint64(0) + BigInt(dir));
  return v.getFloat64(0);
}

const rose = Array.from({ length: 16 }, (_, i) => ({ freq: ((i * 7) % 11) + 1, speed: 5 + i }));
const labels = { gusts: "Böen", from: "aus", calm: "still", n: "N", e: "O", s: "S", w: "W" };

const CASES: Array<[string, () => ReactElement]> = [
  ["SunArc", () => <SunArc sunriseMin={422} sunsetMin={1180} tz="Europe/Berlin" riseLabel="07:02" setLabel="19:40" daylightLabel="12h 38m" />],
  ["airport WindRose", () => <AirportWindRose deg={247} speedText="18" gustText="31" unit="km/h" dirAbbr="WSW" calm={false} labels={labels} />],
  ["WindRose", () => <WindRose rose={rose} colorFor={() => "#60a5fa"} label="W" />],
  ["AnimatedWeatherIcon sun", () => <AnimatedWeatherIcon code={0} isDay temp={18} />],
  ["OktoberfestScene", () => <OktoberfestScene />],
  ["EventScene festival", () => <EventScene theme="festival" />],
  ["EventScene newyear", () => <EventScene theme="newyear" />],
  ["EventScene motorsport", () => <EventScene theme="motorsport" />],
  ["EventScene cycling", () => <EventScene theme="cycling" />],
];

describe("hydrating trig SVGs render the same with the browser's sin/cos", () => {
  it.each(CASES)("%s", (_name, el) => {
    const server = renderToStaticMarkup(el());
    const { sin, cos } = Math;
    try {
      for (const dir of [1, -1] as const) {
        Math.sin = (x: number) => ulpStep(sin(x), dir);
        Math.cos = (x: number) => ulpStep(cos(x), dir);
        expect(renderToStaticMarkup(el()), `sin/cos ${dir > 0 ? "+" : "-"}1 ulp`).toBe(server);
      }
    } finally {
      Math.sin = sin;
      Math.cos = cos;
    }
  });
});
