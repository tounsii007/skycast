import { describe, expect, it } from "vitest";
import { normalizeVerdict, isValidSlug, normalizeCc, accuracyPct, feedbackSummary } from "./feedback";

describe("normalizeVerdict", () => {
  it("maps positive synonyms to 'accurate'", () => {
    for (const v of ["accurate", "up", "yes", "1", "ACCURATE", " Up "]) expect(normalizeVerdict(v)).toBe("accurate");
  });
  it("maps negative synonyms to 'off'", () => {
    for (const v of ["off", "down", "no", "0", "inaccurate", "DOWN"]) expect(normalizeVerdict(v)).toBe("off");
  });
  it("rejects junk", () => {
    for (const v of ["", "maybe", null, undefined, 42, {}]) expect(normalizeVerdict(v)).toBeNull();
  });
});

describe("isValidSlug", () => {
  it("accepts kebab tokens", () => {
    for (const s of ["berlin", "new-york-city", "sao-paulo", "a", "x1-2-3"]) expect(isValidSlug(s)).toBe(true);
  });
  it("rejects anything else", () => {
    for (const s of ["", "Berlin", "a b", "a/b", "a".repeat(81), "über", 5, null]) expect(isValidSlug(s)).toBe(false);
  });
});

describe("normalizeCc", () => {
  it("uppercases a valid alpha-2 code", () => {
    expect(normalizeCc("de")).toBe("DE");
    expect(normalizeCc("US")).toBe("US");
  });
  it("returns '' for anything else", () => {
    for (const c of ["", "DEU", "d", "12", null, undefined]) expect(normalizeCc(c)).toBe("");
  });
});

describe("accuracyPct", () => {
  it("returns the rounded percentage of accurate votes", () => {
    expect(accuracyPct(3, 1)).toBe(75);
    expect(accuracyPct(1, 1)).toBe(50);
    expect(accuracyPct(9, 1)).toBe(90);
  });
  it("returns null when there are no votes", () => {
    expect(accuracyPct(0, 0)).toBeNull();
  });
});


describe("feedbackSummary", () => {
  it("shows counts and withholds percentages below twenty votes", () => {
    expect(feedbackSummary(2, 0)).toEqual({ accurate: 2, off: 0, total: 2, pct: null });
    expect(feedbackSummary(18, 2)?.pct).toBe(90);
    expect(feedbackSummary(0, 20)?.pct).toBe(0);
  });
  it("rejects missing or invalid samples", () => {
    expect(feedbackSummary(0, 0)).toBeNull();
    for (const value of [-1, NaN, Infinity, 1.5, "2", null, Number.MAX_SAFE_INTEGER + 1]) {
      expect(feedbackSummary(value, 2)).toBeNull();
      expect(feedbackSummary(2, value)).toBeNull();
    }
    expect(feedbackSummary(Number.MAX_SAFE_INTEGER, 1)).toBeNull();
  });
});
