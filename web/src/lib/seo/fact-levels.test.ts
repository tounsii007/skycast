import { describe, it, expect } from "vitest";
import { factDescriptor, factLocaleCovered } from "./fact-levels";
import { LOCALES } from "@/lib/i18n";

// Every APP locale must render the qualitative status badges (wind "Calm", cloud
// "Cloudy", visibility "Excellent", …) in-language — no English fallback leaking
// onto an Arabic/Persian/CJK page. en-US intentionally shares the "en" wording.
const LANGS = LOCALES.map((l) => l.code).filter((c) => c !== "en-US");

describe("fact-levels — every app language is localized (no English fallback)", () => {
  it("has own descriptor/level/aq tables for every app language", () => {
    for (const lang of LANGS) {
      expect(factLocaleCovered(lang), `${lang} is missing localized fact tables`).toBe(true);
    }
  });

  it("Arabic/Persian keep normal (non-reversed) script order", () => {
    // Trivial guard that the strings weren't stored mangled: "Calm" in ar is هادئة,
    // in fa آرام — both must be present verbatim (not reversed).
    expect(factDescriptor("wind", "ar", 0)).toBe("هادئة");
    expect(factDescriptor("wind", "fa", 0)).toBe("آرام");
  });
});
