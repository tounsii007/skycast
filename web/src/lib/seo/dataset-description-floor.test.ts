import { describe, it, expect } from "vitest";
import { datasetLd } from "./jsonld";
import { dsVars } from "./dataset-variables";
import { CONFIDENCE_PS_LOCALES } from "./confidence-locales";

/**
 * Google's Dataset floor is 50 CHARACTERS, which is a rule about scripts, not about content.
 *
 * GSC on 27.08.2026 listed exactly one invalid Dataset across 781 valid ones:
 * /zh/forecast-confidence/china/jianning, "Ungültige Stringlänge in Feld description". The string
 * is a complete, well-written sentence — 45 characters of Chinese, where the English twin runs to
 * roughly 180. ja and ko write the same sentences just as compactly, so patching that one
 * translation would have left the class open; the floor is enforced in datasetLd instead, and only
 * with metadata the node already carries.
 */
const chars = (s: string) => [...s].length;
const descOf = (ld: object) => (ld as { description: string }).description;

// The exact variables /forecast-confidence declares, in the same order as ForecastConfidence.tsx.
const CONFIDENCE_VARS = ["Median daily high (°C)", "Temperature spread p10–p90 (°C)", "Rain probability (%)", "Confidence level"];

describe("Dataset description floor", () => {
  it("lifts the real zh forecast-confidence description over 50 characters", () => {
    const raw = CONFIDENCE_PS_LOCALES.zh["confidence.metaDesc"]
      .replace("{city}", "株洲").replace("{country}", "中国");
    // The premise of the whole fix: the source string really is too short.
    expect(chars(raw), "the zh sentence is what Google rejected").toBeLessThan(50);
    const ld = datasetLd({
      name: "株洲预报可信度",
      description: raw,
      path: "/zh/forecast-confidence/china/zhuzhou",
      variables: dsVars("zh", CONFIDENCE_VARS),
    });
    expect(chars(descOf(ld))).toBeGreaterThanOrEqual(50);
    expect(descOf(ld)).toContain(raw); // the translation is extended, never replaced
  });

  it("also holds for ja and ko, which write just as compactly", () => {
    for (const lang of ["ja", "ko"]) {
      const raw = CONFIDENCE_PS_LOCALES[lang]["confidence.metaDesc"]
        .replace("{city}", "東京").replace("{country}", "日本");
      const ld = datasetLd({ name: "x", description: raw, path: "/x", variables: dsVars(lang, CONFIDENCE_VARS) });
      expect(chars(descOf(ld)), `${lang} must clear the floor`).toBeGreaterThanOrEqual(50);
    }
  });

  it("prefers place and period over the variable list", () => {
    const ld = datasetLd({
      name: "n", description: "短描述。", path: "/p",
      spatialPlace: "株洲市", temporalCoverage: "1991-01-01/2020-12-31",
      variables: ["气温（°C）"],
    });
    expect(descOf(ld)).toBe("短描述。 · 株洲市 · 1991-01-01/2020-12-31 · 气温（°C）");
  });

  it("leaves a description that already clears the floor untouched", () => {
    const long = "How reliable is the forecast for Zhuzhou, China? Ensemble spread, day by day.";
    const ld = datasetLd({ name: "n", description: long, path: "/p", spatialPlace: "Zhuzhou", variables: ["Rain probability (%)"] });
    expect(descOf(ld)).toBe(long);
  });

  it("never repeats a fact the sentence already names", () => {
    const ld = datasetLd({ name: "n", description: "株洲的可信度。", path: "/p", spatialPlace: "株洲", variables: ["降水概率（%）", "气温不确定性锥"] });
    // "株洲" is already in the sentence — appending it again would pad without informing.
    expect(descOf(ld)).toBe("株洲的可信度。 · 降水概率（%） · 气温不确定性锥");
  });

  it("stops at the facts it has, even if that leaves it short", () => {
    // Honest floor: a node with two short variables and nothing else cannot reach 50 characters,
    // and inventing a sentence to get there is exactly what must not happen. Every real caller
    // that was short carries enough metadata (see the zh/ja/ko cases above).
    const ld = datasetLd({ name: "n", description: "短。", path: "/p", variables: ["气温", "降水"] });
    expect(descOf(ld)).toBe("短。 · 气温 · 降水");
  });

  it("adds no filler when the node carries nothing else", () => {
    const ld = datasetLd({ name: "n", description: "短。", path: "/p" });
    expect(descOf(ld)).toBe("短。");
  });
});
