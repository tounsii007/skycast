import { describe, expect, it } from "vitest";
import {
  nowcastWeight,
  alignMinutely15,
  blendNowcastPrecip,
  hourIndexFor,
  applyNowcastToBody,
  extractNowcast,
} from "./nowcast-blend";

describe("extractNowcast", () => {
  it("returns [] when there is no minutely_15 block", () => {
    expect(extractNowcast({ current: { time: "2026-07-03T09:00" } })).toEqual([]);
    expect(extractNowcast({})).toEqual([]);
    expect(extractNowcast(null)).toEqual([]);
  });

  it("takes the next N buckets at/after current.time with mm + probability", () => {
    const body = {
      current: { time: "2026-07-03T09:05" },
      minutely_15: {
        time: ["2026-07-03T08:45", "2026-07-03T09:00", "2026-07-03T09:15", "2026-07-03T09:30"],
        precipitation: [1.0, 0.5, 0.2, 0],
        precipitation_probability: [90, 80, 40, 10],
      },
    };
    const out = extractNowcast(body, 2);
    // now = "2026-07-03T09:05"; first bucket with time >= now is 09:15 (09:00 is past).
    expect(out.length).toBe(2);
    expect(out[0]).toEqual({ time: "2026-07-03T09:15", precipitation: 0.2, precipitationProbability: 40 });
    expect(out[1]).toEqual({ time: "2026-07-03T09:30", precipitation: 0, precipitationProbability: 10 });
  });

  it("keeps the provider probability before presentation rounding", () => {
    const out = extractNowcast({
      current: { time: "2026-07-03T09:00" },
      minutely_15: { time: ["2026-07-03T09:00"], precipitation: [null], precipitation_probability: [55.6] },
    });
    expect(out[0].precipitation).toBe(0);
    expect(out[0].precipitationProbability).toBe(55.6);
  });
});

describe("nowcastWeight", () => {
  it("decays linearly from 1 at k=0 to 0 at the horizon", () => {
    expect(nowcastWeight(0, 2)).toBe(1);
    expect(nowcastWeight(1, 2)).toBe(0.5);
    expect(nowcastWeight(2, 2)).toBe(0); // out of window
    expect(nowcastWeight(0, 0)).toBe(0); // guard
  });
});

describe("alignMinutely15", () => {
  it("sums 15-min precip into the matching hourly bucket", () => {
    const hourly = ["2026-06-29T09:00", "2026-06-29T10:00"];
    const m15t = ["2026-06-29T09:00", "2026-06-29T09:15", "2026-06-29T09:30", "2026-06-29T09:45", "2026-06-29T10:00"];
    const m15p = [0.1, 0.2, 0.0, 0.2, 1.0];
    expect(alignMinutely15(hourly, m15t, m15p)).toEqual([0.5, 1.0]);
  });
  it("leaves an uncovered hour undefined", () => {
    expect(alignMinutely15(["2026-06-29T11:00"], ["2026-06-29T09:00"], [0.3])).toEqual([undefined]);
  });
});

describe("blendNowcastPrecip", () => {
  const model = [5, 5, 5, 5];
  const nowcast = [1, 1, 1, 1];

  it("weights the nowcast fully at fromIdx, half at +1, model at +2", () => {
    // k=0: 1*1 + 0*5 = 1; k=1: 0.5*1 + 0.5*5 = 3; k=2: outside window → 5
    expect(blendNowcastPrecip(model, nowcast, 0, 2)).toEqual([1, 3, 5, 5]);
  });
  it("keeps the model where the nowcast is missing", () => {
    expect(blendNowcastPrecip(model, [undefined, undefined, undefined, undefined], 0, 2)).toEqual([5, 5, 5, 5]);
  });
  it("respects fromIdx offset and bounds", () => {
    expect(blendNowcastPrecip(model, nowcast, 2, 2)).toEqual([5, 5, 1, 3]);
    expect(blendNowcastPrecip(model, nowcast, 3, 2)).toEqual([5, 5, 5, 1]); // +1 is out of bounds
  });
});

describe("hourIndexFor", () => {
  it("finds the hourly step containing now, else 0", () => {
    const times = ["2026-06-29T08:00", "2026-06-29T09:00", "2026-06-29T10:00"];
    expect(hourIndexFor(times, "2026-06-29T09:30")).toBe(1);
    expect(hourIndexFor(times, "2026-06-29T23:00")).toBe(0);
  });
});

describe("applyNowcastToBody", () => {
  it("blends the near-term hourly precipitation in place", () => {
    const body = {
      current: { time: "2026-06-29T09:00" },
      hourly: {
        time: ["2026-06-29T09:00", "2026-06-29T10:00", "2026-06-29T11:00"],
        precipitation: [5, 5, 5],
      },
      minutely_15: {
        time: ["2026-06-29T09:00", "2026-06-29T09:15", "2026-06-29T09:30", "2026-06-29T09:45", "2026-06-29T10:00", "2026-06-29T10:15", "2026-06-29T10:30", "2026-06-29T10:45"],
        precipitation: [0.25, 0.25, 0.25, 0.25, 0, 0, 0, 0], // hour09 → 1, hour10 → 0
      },
    };
    applyNowcastToBody(body, 2);
    // hour09 (k=0, w=1): nowcast 1 → 1; hour10 (k=1, w=0.5): 0.5*0 + 0.5*5 = 2.5; hour11 untouched
    expect(body.hourly.precipitation).toEqual([1, 2.5, 5]);
  });

  it("is a no-op without minutely_15 (most regions / fallbacks)", () => {
    const body = { current: { time: "t" }, hourly: { time: ["t"], precipitation: [3] } };
    applyNowcastToBody(body, 2);
    expect(body.hourly.precipitation).toEqual([3]);
  });

  it("never throws on odd shapes", () => {
    expect(() => applyNowcastToBody(null)).not.toThrow();
    expect(() => applyNowcastToBody({ hourly: 5 })).not.toThrow();
  });
});
