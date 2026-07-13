import { describe, it, expect } from "vitest";
import { faqx, type FaqXKey } from "./faq-extra";

const KEYS: FaqXKey[] = ["aqiA1", "aqiQ3", "aqiA3", "pollenA1", "pollenQ3", "pollenA3"];
const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);

describe("faqx — localized FAQ copy with placeholder substitution", () => {
  it("returns a non-empty string for every key, unchanged without vars", () => {
    for (const k of KEYS) {
      const raw = faqx("en", k);
      expect(raw.length).toBeGreaterThan(0);
      expect(faqx("en", k, undefined)).toBe(raw);
    }
  });

  it("substitutes every provided placeholder (none left as {token})", () => {
    for (const k of KEYS) {
      const phs = placeholders(faqx("en", k));
      if (!phs.length) continue;
      const vars = Object.fromEntries(phs.map((p) => [p, "VAL"]));
      const out = faqx("en", k, vars);
      expect(out, k).not.toMatch(/\{\w+\}/);
    }
  });

  it("keeps an UNprovided placeholder literal (never blanks it out)", () => {
    const k = KEYS.find((key) => placeholders(faqx("en", key)).length > 0);
    if (!k) return;
    const ph = placeholders(faqx("en", k))[0];
    expect(faqx("en", k, {})).toContain(`{${ph}}`); // missing var → literal preserved
  });

  it("substitutes a numeric 0 as '0' (uses `in`, not a falsy check)", () => {
    const k = KEYS.find((key) => placeholders(faqx("en", key)).length > 0);
    if (!k) return;
    const ph = placeholders(faqx("en", k))[0];
    const out = faqx("en", k, { [ph]: 0 });
    expect(out).not.toContain(`{${ph}}`);
    expect(out).toContain("0");
  });

  it("falls back to English for an unknown language", () => {
    // @ts-expect-error — unmapped lang exercises the runtime en fallback
    expect(faqx("xx", "aqiA1")).toBe(faqx("en", "aqiA1"));
  });
});
