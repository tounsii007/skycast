import { describe, it, expect, vi, beforeEach } from "vitest";

// getFestWeather overlays the live forecast — mock that layer so the "never throws" +
// cache contract is testable without a real forecast fetch.
vi.mock("@/lib/forecast-server", () => ({ getForecastDirect: vi.fn() }));

import { finite, mean, round, modal, meanDir, getFestWeather, __clearFestCache } from "./oktoberfest-server";
import { getForecastDirect } from "@/lib/forecast-server";

const gfd = vi.mocked(getForecastDirect);
/** Build the (sin, cos) sample arrays meanDir consumes, from a list of degrees. */
function dirArrays(degs: number[]): [number[], number[]] {
  return [degs.map((d) => Math.sin((d * Math.PI) / 180)), degs.map((d) => Math.cos((d * Math.PI) / 180))];
}

describe("finite", () => {
  it("keeps only real finite numbers", () => {
    expect(finite(5)).toBe(5);
    expect(finite(0)).toBe(0);
    expect(finite(-3.2)).toBe(-3.2);
    expect(finite(NaN)).toBeNull();
    expect(finite(Infinity)).toBeNull();
    expect(finite("5")).toBeNull();
    expect(finite(null)).toBeNull();
    expect(finite(undefined)).toBeNull();
  });
});

describe("mean / round", () => {
  it("mean averages, null on empty", () => {
    expect(mean([2, 4])).toBe(3);
    expect(mean([5])).toBe(5);
    expect(mean([])).toBeNull();
  });
  it("round respects decimals and passes null through", () => {
    expect(round(3.14159, 2)).toBe(3.14);
    expect(round(2.4)).toBe(2);
    expect(round(2.5)).toBe(3);
    expect(round(null)).toBeNull();
    expect(round(12.34, 1)).toBe(12.3);
  });
});

describe("modal — most frequent code, ties → smaller (calmer)", () => {
  it("picks the most frequent", () => {
    expect(modal([1, 1, 2])).toBe(1);
    expect(modal([3, 2, 2, 2])).toBe(2);
  });
  it("breaks ties toward the numerically smaller code", () => {
    expect(modal([3, 3, 1, 1])).toBe(1);
    expect(modal([1, 1, 3, 3])).toBe(1); // insertion order must NOT change the winner
    expect(modal([61, 61, 3, 3])).toBe(3); // rain(61) vs cloudy(3) tie → calmer 3
  });
  it("handles single + empty", () => {
    expect(modal([5])).toBe(5);
    expect(modal([])).toBeNull();
  });
});

describe("meanDir — circular mean of wind direction", () => {
  it("returns the direction itself for a single sample", () => {
    expect(meanDir(...dirArrays([90]))).toBe(90);
    expect(meanDir(...dirArrays([0]))).toBe(0);
  });
  it("averages ACROSS the 0/360 wrap (350° & 10° → 0°, NOT 180°)", () => {
    // The whole point of a circular mean: a naive arithmetic mean would give 180°.
    expect(meanDir(...dirArrays([350, 10]))).toBe(0);
  });
  it("averages two directions correctly (80° & 100° → 90°)", () => {
    expect(meanDir(...dirArrays([80, 100]))).toBe(90);
  });
  it("returns null with no samples", () => {
    expect(meanDir([], [])).toBeNull();
  });
});

describe("getFestWeather — never throws, structure always intact", () => {
  const edition = {
    year: 2100, // far future → outside any live window; both upstreams will 'fail' here
    start: "2100-09-18",
    end: "2100-10-03",
    dates: ["2100-09-18", "2100-09-19", "2100-09-20"],
  } as never;

  beforeEach(() => {
    __clearFestCache();
    gfd.mockReset();
    vi.unstubAllGlobals();
  });

  it("returns one card per fest day with all-null climate data when BOTH upstreams fail", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 503 })));
    gfd.mockRejectedValue(new Error("no forecast"));
    const days = await getFestWeather(edition, 48.13, 11.55);
    expect(days).toHaveLength(3);
    expect(days.map((d) => d.date)).toEqual(["2100-09-18", "2100-09-19", "2100-09-20"]);
    for (const d of days) {
      expect(d.source).toBe("climate");
      expect(d.tempMax).toBeNull();
      expect(d.weatherCode).toBeNull();
    }
  });

  it("warm-caches per (coord, year): a second call hits neither upstream again", async () => {
    const fetchSpy = vi.fn(async () => new Response(null, { status: 503 }));
    vi.stubGlobal("fetch", fetchSpy);
    gfd.mockRejectedValue(new Error("no forecast"));
    await getFestWeather(edition, 1, 2);
    const callsAfterFirst = fetchSpy.mock.calls.length + gfd.mock.calls.length;
    await getFestWeather(edition, 1, 2);
    expect(fetchSpy.mock.calls.length + gfd.mock.calls.length).toBe(callsAfterFirst);
  });
});
