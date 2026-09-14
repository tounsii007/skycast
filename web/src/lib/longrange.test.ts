import { afterEach, describe, expect, it, vi } from "vitest";
import {
  confidenceBand,
  confidenceScore,
  ensembleProbPrecip,
  ensembleQuantiles,
  getLongrange,
  mapLongrange,
  quantile,
  spreadK,
  trendWord,
  trimToSentence,
  SKILL_HORIZON_DAY,
} from "./longrange";
import type { LrEnsembleResponse, LrForecastResponse } from "./longrange-fields";

describe("quantile + ensembleQuantiles", () => {
  it("quantile interpolates (type-7)", () => {
    expect(quantile([0, 10], 0.5)).toBeCloseTo(5, 6);
    expect(quantile([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0.1)).toBeCloseTo(1, 6);
    expect(quantile([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0.9)).toBeCloseTo(9, 6);
  });
  it("per-day p10<p50<p90 over the members", () => {
    const perDay = [[10, 12, 14, 16, 18], [5, 5, 5, 5, 5]];
    const q = ensembleQuantiles(perDay);
    expect(q[0].p10).toBeLessThan(q[0].p50);
    expect(q[0].p50).toBeLessThan(q[0].p90);
    expect(spreadK(q[0])).toBeGreaterThan(0);
    expect(spreadK(q[1])).toBe(0); // no spread when members agree
  });
});

describe("ensembleProbPrecip", () => {
  it("is the fraction of members ≥ threshold, as %", () => {
    expect(ensembleProbPrecip([[0, 0, 1, 2]], 0.2)).toEqual([50]);
    expect(ensembleProbPrecip([[0, 0, 0, 0]], 0.2)).toEqual([0]);
    expect(ensembleProbPrecip([[1, 1, 1, 1]], 0.2)).toEqual([100]);
  });
});

describe("confidenceScore + bands", () => {
  it("falls as spread grows; clamps to [0,1]", () => {
    expect(confidenceScore(0)).toBe(1);
    expect(confidenceScore(12)).toBe(0);
    expect(confidenceScore(6)).toBeCloseTo(0.5, 2);
    expect(confidenceScore(100)).toBe(0); // clamped
  });
  it("bands + trend words", () => {
    expect(confidenceBand(0.8)).toBe("high");
    expect(confidenceBand(0.5)).toBe("mid");
    expect(confidenceBand(0.2)).toBe("low");
    expect(trendWord(2)).toBe("warming");
    expect(trendWord(-2)).toBe("cooling");
    expect(trendWord(0.1)).toBe("steady");
  });
});

describe("trimToSentence — drops a token-cap fragment", () => {
  it("trims a dangling incomplete sentence to the last complete one", () => {
    expect(trimToSentence("Erwärmung von 3,2 K. Unsicherheit hoch, Spread 12,5 K. Die deterministische")).toBe(
      "Erwärmung von 3,2 K. Unsicherheit hoch, Spread 12,5 K.",
    );
  });
  it("leaves an already-complete answer untouched (and a closing quote)", () => {
    expect(trimToSentence("Warmer trend with low confidence.")).toBe("Warmer trend with low confidence.");
    expect(trimToSentence("It will be warm.”")).toBe("It will be warm.”");
  });
  it("does not cut mid-number (a decimal point is not a sentence end)", () => {
    expect(trimToSentence("Trend is 3.2 K and rising")).toBe("Trend is 3.2 K and rising"); // no boundary → unchanged
  });
  it("handles empty / whitespace", () => {
    expect(trimToSentence("   ")).toBe("");
  });
});

/* ------------------------------ mapper fixtures ---------------------------- */

function forecast(days = 16, base = 15, slope = 0.4): LrForecastResponse {
  const time: string[] = [];
  const t = Date.UTC(2026, 5, 19);
  const tmax: number[] = [];
  const tmin: number[] = [];
  const tmean: number[] = [];
  const pprob: number[] = [];
  const wcode: number[] = [];
  for (let i = 0; i < days; i++) {
    time.push(new Date(t + i * 86400000).toISOString().slice(0, 10));
    const m = base + slope * i;
    tmean.push(m);
    tmax.push(m + 5);
    tmin.push(m - 5);
    pprob.push(30);
    wcode.push(2);
  }
  return {
    latitude: 50,
    longitude: 8,
    timezone: "Europe/Berlin",
    daily: { time, temperature_2m_max: tmax, temperature_2m_min: tmin, temperature_2m_mean: tmean, precipitation_probability_max: pprob, weather_code: wcode },
  };
}

function ensemble(days = 35, members = 20): LrEnsembleResponse {
  const time: string[] = [];
  const t = Date.UTC(2026, 5, 19);
  for (let i = 0; i < days; i++) time.push(new Date(t + i * 86400000).toISOString().slice(0, 10));
  const daily: Record<string, Array<number | null> | string[]> = { time };
  // control + members; spread widens with lead time
  for (let mem = 0; mem <= members; mem++) {
    const suffix = mem === 0 ? "" : `_member${String(mem).padStart(2, "0")}`;
    const offset = (mem - members / 2) * 0.2; // members fan out around the mean
    daily[`temperature_2m_max${suffix}`] = time.map((_, i) => 20 + 0.1 * i + offset * (1 + i / 10));
    daily[`temperature_2m_min${suffix}`] = time.map((_, i) => 10 + 0.1 * i + offset * (1 + i / 10));
    daily[`precipitation_sum${suffix}`] = time.map((_, i) => (mem % 3 === 0 && i > 5 ? 1 : 0));
  }
  return { latitude: 50, longitude: 8, timezone: "Europe/Berlin", daily: daily as LrEnsembleResponse["daily"] };
}

describe("mapLongrange", () => {
  it("builds the 16-day spine, marks the skill horizon, computes a warming trend", () => {
    const lr = mapLongrange(forecast(16, 15, 0.5), ensemble());
    expect(lr.days).toHaveLength(16);
    expect(lr.days[0].beyondSkill).toBe(false);
    expect(lr.days[SKILL_HORIZON_DAY].beyondSkill).toBe(true);
    expect(lr.trend16).toBeGreaterThan(0); // rising series
    expect(lr.days[5].tmean).toBeCloseTo(15 + 0.5 * 5, 5);
  });
  it("builds an ensemble cone with widening spread + a confidence score", () => {
    const lr = mapLongrange(forecast(), ensemble(35, 30));
    expect(lr.cone.length).toBe(35);
    expect(lr.cone.every((c) => c.p10 <= c.p50 && c.p50 <= c.p90)).toBe(true);
    // spread on day 30 should exceed day 1 (uncertainty grows with lead time)
    expect(lr.cone[30].p90 - lr.cone[30].p10).toBeGreaterThan(lr.cone[1].p90 - lr.cone[1].p10);
    expect(lr.confidence).toBeGreaterThanOrEqual(0);
    expect(lr.confidence).toBeLessThanOrEqual(1);
    expect(lr.precipProb.length).toBe(35);
  });
  it("degrades to an empty cone when the ensemble is absent (spine still built)", () => {
    const lr = mapLongrange(forecast(), null);
    expect(lr.days).toHaveLength(16);
    expect(lr.cone).toEqual([]);
    expect(lr.confidence).toBe(0);
  });
  it("reads a variable member count dynamically (5 members)", () => {
    const lr = mapLongrange(forecast(), ensemble(20, 5));
    expect(lr.cone.length).toBe(20);
    expect(lr.cone[0].p50).toBeGreaterThan(0);
  });
  it("DROPS ragged null members from the cone (does not coerce them to 0 °C)", () => {
    const ens = ensemble(35, 20);
    // null out 5 members' tails from day 20 on (members terminate at different leads)
    for (let mem = 1; mem <= 5; mem++) {
      const suf = `_member${String(mem).padStart(2, "0")}`;
      for (let d = 20; d < 35; d++) {
        (ens.daily[`temperature_2m_max${suf}`] as Array<number | null>)[d] = null;
        (ens.daily[`temperature_2m_min${suf}`] as Array<number | null>)[d] = null;
      }
    }
    const lr = mapLongrange(forecast(), ens);
    // day 30: the cone must reflect the ~15 remaining members (~21 °C), NOT be
    // dragged toward 0 by the missing members (the pre-fix bug collapsed P10→0).
    expect(lr.cone[30].p10).toBeGreaterThan(8);
    expect(lr.cone[30].p50).toBeGreaterThan(8);
  });
  it("ENDS the cone where the model stops (no flat 0 °C tail, no zero-spread confidence)", () => {
    // icon_seamless, 14.09.2026: all members report to day 7 of 35, every later day is null.
    const ens = ensemble(35, 20);
    for (const [k, series] of Object.entries(ens.daily)) {
      if (k === "time") continue;
      for (let d = 7; d < 35; d++) (series as Array<number | null>)[d] = null;
    }
    const lr = mapLongrange(forecast(), ens);
    expect(lr.cone).toHaveLength(7);
    expect(lr.precipProb).toHaveLength(7);
    expect(lr.cone.every((c) => c.p50 > 8)).toBe(true);
    expect(lr.meanSpreadK).toBeGreaterThan(0);
    expect(lr.members).toBe(21); // control + 20 members
  });
  it("reports no members and zero confidence when no day has enough members", () => {
    const ens = ensemble(35, 20);
    for (const [k, series] of Object.entries(ens.daily)) {
      if (k === "time") continue;
      (series as Array<number | null>).fill(null);
    }
    const lr = mapLongrange(forecast(), ens);
    expect(lr.cone).toEqual([]);
    expect(lr.members).toBe(0);
    expect(lr.confidence).toBe(0);
  });
});

describe("getLongrange — fetch orchestration (mocked)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("fetches the spine + ensemble and maps them", async () => {
    const seen: string[] = [];
    vi.stubGlobal("fetch", vi.fn(async (u: string | URL) => {
      const url = String(u);
      seen.push(url);
      const body = url.includes("longrange-ensemble") ? ensemble() : forecast();
      return new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
    }));
    const lr = await getLongrange(50, 8);
    expect(seen.some((u) => u.includes("/api/longrange?"))).toBe(true);
    expect(seen.some((u) => u.includes("/api/longrange-ensemble?"))).toBe(true);
    expect(lr.cone.length).toBeGreaterThan(0);
  });

  it("still resolves when the ensemble 429s (cone empty)", async () => {
    vi.stubGlobal("fetch", vi.fn(async (u: string | URL) => {
      if (String(u).includes("longrange-ensemble")) return new Response("rate", { status: 429 });
      return new Response(JSON.stringify(forecast()), { status: 200 });
    }));
    const lr = await getLongrange(50, 8);
    expect(lr.days).toHaveLength(16);
    expect(lr.cone).toEqual([]);
  });

  it("throws when the REQUIRED deterministic spine 429s", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("rate", { status: 429 })));
    await expect(getLongrange(50, 8)).rejects.toThrow(/longrange_429/);
  });
});
