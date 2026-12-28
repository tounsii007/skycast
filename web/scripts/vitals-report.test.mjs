import assert from "node:assert/strict";
import { test } from "node:test";
import { summarizeVitals } from "./vitals-report.mjs";

test("reports the p75 upper bound and sample size for each separate segment", () => {
  const sample = { routeFamily: "weather", deviceClass: "mobile", metric: "LCP", p75UpperBound: 2500, sampleCount: 104 };
  const results = summarizeVitals([
    sample,
    { ...sample, metric: "INP", sampleCount: 39, p75UpperBound: 300 },
    { ...sample, metric: "CLS", p75UpperBound: 0.1 },
    { ...sample, metric: "FCP" },
  ], 100);
  assert.deepEqual(results.map(({ metric, samples, p75UpperBound, unit, sufficientSamples }) =>
    [metric, samples, p75UpperBound, unit, sufficientSamples]), [
    ["LCP", 104, 2500, "ms", true], ["INP", 39, 300, "ms", false], ["CLS", 104, 0.1, "unitless", true],
  ]);
});
