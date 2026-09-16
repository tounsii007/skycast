// @vitest-environment jsdom
// The per-city rain radar must stay out of the server render cost and the initial JS:
//  1. the server markup is the shell only — heading, intro and a frame with RESERVED height;
//  2. the map module (and with it maplibre-gl) is not imported until the frame nears the viewport;
//  3. prefers-reduced-motion keeps the loop paused;
//  4. without a licence-safe radar covering the city, nothing renders at all.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToString } from "react-dom/server";
import { act, render, screen, cleanup, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const canvasImported = vi.fn();
vi.mock("./CityRadarMapCanvas", () => {
  canvasImported();
  return { default: () => <div data-testid="radar-canvas" /> };
});

import { CityRadarMap, RADAR_FRAME_CLASS } from "./CityRadarMap";

const LABELS = {
  play: "Play radar animation",
  pause: "Pause radar animation",
  timeline: "Radar image time",
  updated: "Radar {time}",
  legendLight: "Light",
  legendHeavy: "Heavy",
  unavailable: "Unavailable",
};
const props = { provider: "dwd" as const, attribution: "Radar: Deutscher Wetterdienst (CC BY 4.0)", lat: 52.52, lon: 13.4, cityName: "Berlin", bcp: "en-GB", heading: "Rain radar for Berlin", intro: "Intro sentence.", labels: LABELS };

type IOCallback = (entries: Array<Partial<IntersectionObserverEntry>>) => void;
let ioCallbacks: IOCallback[] = [];

beforeEach(() => {
  ioCallbacks = [];
  canvasImported.mockClear();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(cb: IOCallback) {
        ioCallbacks.push(cb);
      }
      observe() {}
      disconnect() {}
      unobserve() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("CityRadarMap shell", () => {
  it("server-renders the heading, intro and a fixed-height frame without the map", () => {
    const html = renderToString(<CityRadarMap {...props} />);
    expect(html).toContain("<h2");
    expect(html).toContain("Rain radar for Berlin");
    expect(html).toContain("Intro sentence.");
    expect(html).toContain("Deutscher Wetterdienst");
    expect(html).toContain("https://www.dwd.de/");
    expect(RADAR_FRAME_CLASS).toMatch(/\bh-\[\d+px\]/);
    expect(html).toContain(RADAR_FRAME_CLASS);
    expect(html).not.toContain("radar-canvas");
    expect(canvasImported).not.toHaveBeenCalled();
  });

  it("renders nothing (and never loads the map) without a radar provider", () => {
    const html = renderToString(<CityRadarMap {...props} provider={null} />);
    expect(html).toBe("");
    const { container } = render(<CityRadarMap {...props} provider={null} />);
    expect(container.innerHTML).toBe("");
    expect(canvasImported).not.toHaveBeenCalled();
  });

  it("imports the map module only once the frame intersects", async () => {
    render(<CityRadarMap {...props} />);
    await new Promise((r) => setTimeout(r, 20));
    expect(canvasImported).not.toHaveBeenCalled();
    expect(screen.queryByTestId("radar-canvas")).toBeNull();

    act(() => ioCallbacks.forEach((cb) => cb([{ isIntersecting: true }])));
    await waitFor(() => expect(screen.getByTestId("radar-canvas")).toBeTruthy());
    expect(canvasImported).toHaveBeenCalledTimes(1);
  });

  it("keeps maplibre out of the shell's static imports", () => {
    const src = readFileSync(resolve(__dirname, "CityRadarMap.tsx"), "utf8");
    expect(src).not.toMatch(/from\s+"maplibre-gl/);
    expect(src).not.toMatch(/^import\s+(?!type\b)[^;]*"\.\/CityRadarMapCanvas"/m);
    const rn = readFileSync(resolve(__dirname, "RainNowcast.tsx"), "utf8");
    expect(rn).not.toMatch(/maplibre|CityRadarMapCanvas/);
  });
});
