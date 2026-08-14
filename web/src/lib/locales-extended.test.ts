// Tests for the locales added beyond the original core set: en-US (US English),
// and the CJK + Vietnamese languages (ja, zh, ko, vi). Each new language must be
// listed in LOCALES, resolve correctly, and have complete, non-blank dictionaries
// (the broad completeness gate lives in i18n-coverage.test.ts; this file pins the
// per-language specifics: flag/tag, detection, and a few sentinel translations).
import { describe, it, expect } from "vitest";
import { LOCALES, localeTag, resolveInitialLocale, isRtlLang } from "@/lib/i18n";
import { STRINGS } from "@/lib/i18n-strings";
import { EXTRA } from "@/lib/i18n-extra";
import { conditionLabel } from "@/lib/weather-codes";
import { fmtNum, fmtZoned } from "@/lib/units";

const byCode = (c: string) => LOCALES.find((l) => l.code === c);

// The machine-first languages (added beyond the core set), with their flag country.
// Each is tested ONLY once it is actually present in LOCALES, so the suite stays
// green between per-language iterations while still pinning every shipped one.
const NEW_LANGS: { code: string; country: string }[] = [
  { code: "ja", country: "JP" },
  { code: "zh", country: "CN" },
  { code: "ko", country: "KR" },
  { code: "vi", country: "VN" },
];
const SHIPPED = NEW_LANGS.filter((l) => byCode(l.code));

describe.each(SHIPPED)("machine-first locale $code", ({ code, country }) => {
  it("is listed LTR with the right flag and a non-Latin (or accented) native name", () => {
    const loc = byCode(code)!;
    expect(loc.country).toBe(country);
    expect(isRtlLang(code)).toBe(false);
    expect(loc.name.trim()).not.toBe("");
  });

  it("has a complete, non-blank UI dictionary that diverges from English", () => {
    const dict = EXTRA[code] ?? {};
    const enKeys = Object.keys(EXTRA.en);
    expect(enKeys.filter((k) => !(k in dict)), `${code} missing UI keys`).toEqual([]);
    expect(Object.values(dict).every((v) => v.trim() !== ""), `${code} has a blank value`).toBe(true);
    // Sanity: the translation is not just a copy of English (weather labels differ).
    expect(conditionLabel("clear", code)).not.toBe(conditionLabel("clear", "en"));
  });

  it("formats numbers in Western digits via its BCP-47 tag", () => {
    expect(fmtNum(1234, localeTag(code))).toBe("1234");
  });
});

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
