// @vitest-environment jsdom
import { act } from "react";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { NextHoursCurve } from "./NextHoursCurve";

const preference = vi.hoisted(() => ({ reduced: false }));
vi.mock("framer-motion", async importOriginal => ({
  ...await importOriginal<typeof import("framer-motion")>(),
  useReducedMotion: () => preference.reduced,
}));
afterEach(() => { preference.reduced = false; vi.restoreAllMocks(); });

const view = <NextHoursCurve hours={[
  { time: "2026-11-30T10:00", temperature: 10, weatherCode: 2, isDay: true },
  { time: "2026-11-30T11:00", temperature: 14, weatherCode: 1, isDay: true },
  { time: "2026-11-30T12:00", temperature: 12, weatherCode: 2, isDay: true },
]} timezone="Asia/Shanghai" tag="de-DE" code="de" units="metric"
  labels={{ low: "Tief", high: "Hoch", now: "Jetzt" }} ariaLabel="Temperaturverlauf" />;

it("keeps the initial temperature curve identical across motion preferences", () => {
  const server = renderToString(view);
  preference.reduced = true;
  expect(renderToString(view)).toBe(server);
});

it("hydrates reduced-motion city charts without changing or hiding their values", async () => {
  const container = document.createElement("div");
  container.innerHTML = renderToString(view);
  document.body.appendChild(container);
  preference.reduced = true;
  const errors: unknown[] = [];
  const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
  let root: ReturnType<typeof hydrateRoot> | undefined;
  try {
    await act(async () => { root = hydrateRoot(container, view, { onRecoverableError: error => errors.push(error) }); });
    expect(errors).toEqual([]);
    expect(consoleError).not.toHaveBeenCalled();
    expect(container.querySelector("clipPath rect")?.getAttribute("width")).toBe("480");
    expect(container.textContent).toContain("Jetzt");
  } finally {
    if (root) await act(async () => root!.unmount());
    container.remove();
  }
});
