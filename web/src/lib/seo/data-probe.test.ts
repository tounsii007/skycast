import { describe, it, expect } from "vitest";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { probeUpstream, gateHasData } from "./data-probe";

describe("probeUpstream separates 'no data' from 'no answer'", () => {
  it("a value → answered", async () => {
    expect(await probeUpstream(async () => ({ x: 1 }))).toEqual({ data: { x: 1 }, upstreamOk: true });
  });

  it("a resolved null → ANSWERED, with nothing for this coordinate", async () => {
    // The asymmetry that matters: null is not a failure. The models can legitimately have no
    // usable series for a place, and that IS a reason not to index it.
    expect(await probeUpstream(async () => null)).toEqual({ data: null, upstreamOk: true });
  });

  it("a throw → no answer", async () => {
    expect(
      await probeUpstream(async () => {
        throw new Error("upstream down");
      }),
    ).toEqual({ data: null, upstreamOk: false });
  });

  it("does not let the error escape — a canonical tag is no reason to 500 a page", async () => {
    await expect(probeUpstream(async () => Promise.reject(new Error("boom")))).resolves.toBeTruthy();
  });
});

describe("gateHasData", () => {
  it("passes the vertical's own verdict through when the upstream answered", () => {
    expect(gateHasData(true, { upstreamOk: true })).toBe(true);
    expect(gateHasData(false, { upstreamOk: true })).toBe(false); // the real thin case
  });

  it("does not index an empty fallback merely because its upstream failed", () => {
    expect(gateHasData(false, { upstreamOk: false })).toBe(false);
    expect(gateHasData(false, { upstreamOk: false }, true)).toBe(true);
    expect(gateHasData(true, { upstreamOk: false })).toBe(true);
    expect(gateHasData(false, { upstreamOk: true }, true)).toBe(false);
  });
});

describe("the climate family routes its robots gate through it", () => {
  // The three call sites the 31.08.2026 finding named: /climate-risk/<city> (the fifteen
  // million-cities) and /climate/<city> plus /climate/<city>/<seg> (which /climate/taichung sat
  // on). Greps, because these modules pull the place datasets.
  const CASES: Array<[file: string, needle: RegExp]> = [
    ["src/lib/seo/climate-risk-meta.ts", /gateHasData\(hasRiskData\(brief\)/],
    ["src/components/seo/ClimateCityView.tsx", /gateHasData\(hasClimateData\(clim\)/],
    ["src/components/seo/climate/render.tsx", /gateHasData\(has, projProbe\)/],
    ["src/components/seo/BestTimeView.tsx", /gateHasData\(hasClimateData\(climProbe\.data\), climProbe\)/],
  ];
  for (const [file, needle] of CASES) {
    it(`${file} gates through gateHasData`, () => {
      expect(readFileSync(file, "utf8")).toMatch(needle);
    });
  }

  it("the probe wrappers no longer swallow a failure into a bare null", () => {
    for (const f of ["src/lib/seo/climate-cached.ts", "src/lib/seo/climate-projection-cached.ts"]) {
      const src = readFileSync(f, "utf8");
      expect(src, `${f}: still hand-rolls try/catch → null`).toMatch(/probeUpstream\(/);
    }
  });
});

describe("what is NOT converted yet — the same shape in the other verticals", () => {
  /**
   * The conflation is not unique to the climate family: ~28 more per-city routes call
   * `cityDataRobots(city, hasXData(fetchResult))` where the fetch result is null on failure. They
   * are untouched on purpose — converting thirty routes in one change to repair a finding measured
   * on three of them would be a worse trade than doing it deliberately, vertical by vertical.
   *
   * This case exists so the size of the remaining work stays visible instead of being rediscovered.
   * If it fails because the number moved, that is the point: update it, and say which way it moved.
   */
  it("counts the routes still gating on a bare fetch result", () => {
    const out = execSync(
      'git grep -l "cityDataRobots\\(Lang\\)\\?(.*has[A-Z][A-Za-z]*Data(" -- "src/app" "src/components" || true',
      { encoding: "utf8" },
    );
    // A converted file still matches the grep — `gateHasData(hasClimateData(clim), …)` sits inside
    // the same call — so subtract the ones that route through the probe.
    const unconverted = out
      .split("\n")
      .filter(Boolean)
      .filter((f) => !readFileSync(f, "utf8").includes("gateHasData("));
    // Measured 01.09.2026: 32 files match the grep, two of them converted here (ClimateCityView and
    // climate/render). climate-risk-meta does not match at all — its gate reads a probe field, not
    // a hasXData call. That left THIRTY per-city routes still conflating an outage with thin
    // content: air-quality, farming-weather, fire-weather, flood-risk, heat-stress,
    // mountain-weather, pollen, rain-nowcast, river-weather, solar-weather, surf-weather, uv-index
    // and wind-energy in both trees, plus faq / history / long-range / outdoor.
    //
    // 04.10.2026: TWENTY-NINE. /best-time-to-visit converted while that vertical was being
    // modernised — `getClimateDirectCached` swallowed an archive failure into null exactly like
    // the three before it, so one hiccup took a destination page noindex for the full 24-hour
    // revalidate window. It now gates through `getClimateDirectProbeCached` + gateHasData.
    //
    // Untouched on purpose: converting thirty routes in one change, to repair a finding measured on
    // three of them, is a worse trade than doing it vertical by vertical. This number keeps the
    // remaining work visible instead of letting it be rediscovered. Lower is better; a RISE means a
    // new vertical copied the pattern and should adopt lib/seo/data-probe instead.
    expect(unconverted.length, `still conflating an outage with thin content:\n  ${unconverted.join("\n  ")}`).toBeLessThanOrEqual(29);
  });
});
