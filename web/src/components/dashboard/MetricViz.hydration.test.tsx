// @vitest-environment jsdom
import { act } from "react";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { CompassDial, RingGauge, ScaleBar } from "./MetricViz";
import { WindRose } from "../seo/WindRose";
import { AirportConditions } from "../seo/AirportConditions";

const preference = vi.hoisted(() => ({ reduced: false }));
vi.mock("framer-motion", async importOriginal => ({
  ...await importOriginal<typeof import("framer-motion")>(),
  useReducedMotion: () => preference.reduced,
}));
afterEach(() => { preference.reduced = false; vi.restoreAllMocks(); });

it("hydrates the displayed measurements when the browser requests reduced motion", async () => {
  const view = <div><CompassDial dir={240} color="#abc" /><RingGauge value={60} max={100} color="#abc" /><ScaleBar frac={0.7} color="#abc" /></div>;
  const container = document.createElement("div");
  container.innerHTML = renderToString(view);
  expect(container.querySelector("g")?.style.transform).toBe("rotate(240deg)");
  document.body.appendChild(container);
  preference.reduced = true;
  const errors: unknown[] = [];
  const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
  let root: ReturnType<typeof hydrateRoot>;
  await act(async () => { root = hydrateRoot(container, view, { onRecoverableError: error => errors.push(error) }); });
  expect(errors).toEqual([]);
  expect(consoleError).not.toHaveBeenCalled();
  await act(async () => root.unmount());
  container.remove();
});

it("keeps the airport needle's initial SVG identical across motion preferences", () => {
  const view = <WindRose deg={240} speedText="18" gustText="30" unit="km/h" dirAbbr="WSW" calm={false}
    labels={{ gusts: "Gusts", from: "from", calm: "calm", n: "N", e: "E", s: "S", w: "W" }} />;
  const server = renderToString(view);
  preference.reduced = true;
  expect(renderToString(view)).toBe(server);
});

it("keeps airport metric tiles identical across motion preferences", () => {
  const view = <AirportConditions category="VFR" categoryColor="#abc" categoryDesc="Good visibility"
    categoryLabel="Flight category" conditionsLabel="Conditions" note="Station reading"
    metrics={[{ key: "cloud", label: "Cloud", value: "60%", raw: 60 },
      { key: "wind", label: "Wind", value: "18 km/h", raw: 240 }]} />;
  const server = renderToString(view);
  preference.reduced = true;
  expect(renderToString(view)).toBe(server);
});
