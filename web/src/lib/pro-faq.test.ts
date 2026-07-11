import { describe, it, expect } from "vitest";
import { LOCALES } from "@/lib/i18n";
import { PRO_FAQ, proFaq } from "@/lib/pro-faq";

const EN_LEN = PRO_FAQ.en.length;

describe("pro-faq — professional FAQ is complete and native for every locale", () => {
  it("English defines a non-trivial question set", () => {
    expect(EN_LEN).toBeGreaterThanOrEqual(7);
  });

  it("every app locale resolves to the full set of question/answer pairs", () => {
    for (const { code } of LOCALES) {
      const items = proFaq(code);
      expect(items.length, `${code} FAQ length`).toBe(EN_LEN);
      for (const it of items) {
        expect(it.q.trim(), `${code} has an empty question`).not.toBe("");
        expect(it.a.trim(), `${code} has an empty answer`).not.toBe("");
      }
    }
  });

  it("every language has a NATIVE entry (only the en-US variant may alias English)", () => {
    for (const { code } of LOCALES) {
      if (code === "en-US") continue; // formatting-only variant → reuses English text
      expect(PRO_FAQ[code], `${code} is missing a native FAQ translation`).toBeTruthy();
      // A native set must differ from English for non-English languages.
      if (code !== "en") {
        expect(PRO_FAQ[code][0].q, `${code} Q1 looks like an untranslated English copy`).not.toBe(PRO_FAQ.en[0].q);
      }
    }
  });
});
