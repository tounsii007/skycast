import { describe, it, expect } from "vitest";
import { isRtlLang, resolveInitialLocale } from "./i18n";

// <html dir> contract for the app shell + a logic-level round-trip showing a saved
// choice is honoured on the next open (the persistence half of "language stays").
describe("isRtlLang (<html dir>)", () => {
  it("marks Arabic and Persian as right-to-left", () => {
    expect(isRtlLang("ar")).toBe(true);
    expect(isRtlLang("fa")).toBe(true);
  });

  it("treats every other supported locale as left-to-right", () => {
    for (const c of ["en", "de", "fr", "es", "he-not-supported", "tr", "ru", "uk"]) {
      expect(isRtlLang(c)).toBe(false);
    }
  });
});

describe("saved-locale round trip (persistence after a change)", () => {
  it("honours each persisted choice on the next open, regardless of browser language", () => {
    // setCode persists `code`; on the next mount resolveInitialLocale reads that saved
    // value (priority over the browser language) → the picked language sticks.
    // Browser is en-GB (not en-US) so the unsupported-saved fallback lands on bare
    // "en", isolating this from the en-US exact-tag match (covered separately).
    for (const picked of ["fr", "de", "ar", "ja-unsupported-falls-through"]) {
      const expected = ["fr", "de", "ar"].includes(picked) ? picked : "en";
      expect(resolveInitialLocale({ seg: "", saved: picked, nav: "en-GB" })).toBe(expected);
    }
  });
});
