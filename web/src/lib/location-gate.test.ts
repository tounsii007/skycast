import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  PLACEHOLDER_LAT,
  PLACEHOLDER_LON,
  __resetLocationGate,
  isPlaceholderCoord,
  locationPending,
  onLocationSettled,
  settleLocation,
  shouldDeferFetch,
} from "./location-gate";

// LocationProvider starts every session on a San-Francisco placeholder and only then resolves the
// real place. Coordinate hooks that fire on the placeholder issue a full round of upstream calls
// for a city the user never sees, abort them, and fetch again — measured at 2.3 s of wasted work
// per view, and double the load on the rate-limited weather providers. These tests pin the gate
// that prevents it, including the two ways it must NOT misfire: on explicit coordinates, and when
// resolution never completes at all.

const read = (rel: string) => readFileSync(resolve(process.cwd(), rel), "utf8");

beforeEach(() => __resetLocationGate());

describe("placeholder detection", () => {
  it("recognises the untouched default coordinates", () => {
    expect(isPlaceholderCoord(PLACEHOLDER_LAT, PLACEHOLDER_LON)).toBe(true);
  });

  it("ignores every other place — including its immediate neighbourhood", () => {
    for (const [lat, lon] of [
      [52.52, 13.405], // Berlin
      [35.6762, 139.6503], // Tokyo
      [0, 0], // null island
      [PLACEHOLDER_LAT + 0.01, PLACEHOLDER_LON], // Oakland-ish — a real, different place
      [PLACEHOLDER_LAT, PLACEHOLDER_LON + 0.01],
      [-PLACEHOLDER_LAT, -PLACEHOLDER_LON], // sign flip must not match
    ]) {
      expect(isPlaceholderCoord(lat, lon), `${lat},${lon}`).toBe(false);
    }
  });

  it("tolerates float noise at ~10 m", () => {
    expect(isPlaceholderCoord(PLACEHOLDER_LAT + 1e-9, PLACEHOLDER_LON - 1e-9)).toBe(true);
  });
});

describe("deferral", () => {
  it("defers the placeholder while resolution is pending", () => {
    expect(locationPending()).toBe(true);
    expect(shouldDeferFetch(PLACEHOLDER_LAT, PLACEHOLDER_LON)).toBe(true);
  });

  it("never defers an explicit coordinate — an airport or city page must fetch at once", () => {
    expect(shouldDeferFetch(50.0379, 8.5622)).toBe(false); // Frankfurt Airport
    expect(shouldDeferFetch(52.52, 13.405)).toBe(false);
  });

  it("stops deferring once the location settles — even for the placeholder itself", () => {
    settleLocation();
    expect(locationPending()).toBe(false);
    // A user who really IS in San Francisco must still get their forecast.
    expect(shouldDeferFetch(PLACEHOLDER_LAT, PLACEHOLDER_LON)).toBe(false);
  });
});

describe("subscription", () => {
  it("notifies waiters exactly once", () => {
    let calls = 0;
    onLocationSettled(() => calls++);
    settleLocation();
    settleLocation(); // a second settle must not re-notify
    expect(calls).toBe(1);
  });

  it("runs the callback immediately when already settled", () => {
    settleLocation();
    let called = false;
    onLocationSettled(() => (called = true));
    expect(called).toBe(true);
  });

  it("unsubscribing prevents the callback", () => {
    let called = false;
    const off = onLocationSettled(() => (called = true));
    off();
    settleLocation();
    expect(called).toBe(false);
  });

  it("one waiter throwing does not strand the others", () => {
    const seen: string[] = [];
    onLocationSettled(() => seen.push("a"));
    onLocationSettled(() => {
      throw new Error("boom");
    });
    onLocationSettled(() => seen.push("c"));
    expect(() => settleLocation()).not.toThrow();
    // Both the gate and every well-behaved subscriber must survive a broken one — otherwise the
    // views behind them sit on a spinner for the rest of the session.
    expect(locationPending()).toBe(false);
    expect(seen).toEqual(["a", "c"]);
  });
});

describe("wiring (a new coordinate hook can't skip the gate)", () => {
  const hooks = read("src/lib/hooks.ts");

  it("every (lat, lon) hook consults the gate", () => {
    // Hooks whose first two parameters are lat/lon are, by construction, the ones that can be
    // handed the placeholder. Each must call useLocationGate.
    const names = [...hooks.matchAll(/export function (use\w+)\(lat: number, lon: number/g)].map(
      (m) => m[1],
    );
    expect(names.length, "no coordinate hooks found — did the signature style change?")
      .toBeGreaterThan(4);
    for (const name of names) {
      const body = hooks.slice(hooks.indexOf(`export function ${name}(`));
      const next = body.slice(1).search(/\nexport function /);
      const scope = next === -1 ? body : body.slice(0, next);
      expect(scope, `${name} would fetch for the San-Francisco placeholder`).toContain(
        "useLocationGate(lat, lon)",
      );
      expect(scope, `${name} reads the gate but never acts on it`).toContain("if (deferred) return");
    }
  });

  it("the provider releases the gate on every path that yields a real place", () => {
    const ctx = read("src/lib/location-context.tsx");
    // Saved place, detected place, and the give-up deadline. Miss any one and views hang.
    expect((ctx.match(/settleLocation\(\)/g) ?? []).length).toBeGreaterThanOrEqual(2);
    expect(ctx).toMatch(/setTimeout\(settleLocation/);
  });
});
