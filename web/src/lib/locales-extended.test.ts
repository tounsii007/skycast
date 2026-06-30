// Tests for the locales added beyond the original core set: en-US (US English),
// and the CJK + Vietnamese languages (ja, zh, ko, vi). Each new language must be
// listed in LOCALES, resolve correctly, and have complete, non-blank dictionaries
// (the broad completeness gate lives in i18n-coverage.test.ts; this file pins the
// per-language specifics: flag/tag, detection, and a few sentinel translations).
import { describe, it, expect } from "vitest";
import { LOCALES, localeTag, resolveInitialLocale, isRtlLang, STRINGS } from "@/lib/i18n";
import { EXTRA } from "@/lib/i18n-extra";
import { fmtNum, fmtZoned } from "@/lib/units";

const byCode = (c: string) => LOCALES.find((l) => l.code === c);

describe("en-US (US English app locale)", () => {
  it("is listed with the US flag and reuses the English strings", () => {
    const loc = byCode("en-US");
    expect(loc, "en-US must be in LOCALES").toBeTruthy();
    expect(loc!.country).toBe("US");
    expect(isRtlLang("en-US")).toBe(false);
    // Aliased to English (same UI text; only Intl formatting differs).
    expect(STRINGS["en-US"]).toBe(STRINGS.en);
    expect(EXTRA["en-US"]).toBe(EXTRA.en);
  });

  it("is auto-detected from an en-US browser, but a bare/other-region en stays en", () => {
    expect(resolveInitialLocale({ seg: "", saved: null, nav: "en-US" })).toBe("en-US");
    expect(resolveInitialLocale({ seg: "", saved: null, nav: "en-GB" })).toBe("en");
    expect(resolveInitialLocale({ seg: "", saved: null, nav: "en" })).toBe("en");
    // A saved choice still wins over the browser language.
    expect(resolveInitialLocale({ seg: "", saved: "de", nav: "en-US" })).toBe("de");
  });

  it("formats with US conventions (Western digits, M/D/YYYY) via its BCP-47 tag", () => {
    const tag = localeTag("en-US");
    expect(tag).toBe("en-US");
    expect(fmtNum(1234, tag)).toBe("1234"); // Western digits, no grouping
    // US month/day/year order (distinct from en-GB's D/M/Y).
    expect(fmtZoned("2026-07-04", tag, { month: "numeric", day: "numeric", year: "numeric" })).toBe("7/4/2026");
  });
});
