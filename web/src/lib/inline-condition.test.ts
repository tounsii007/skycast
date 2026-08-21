import { describe, it, expect } from "vitest";
import { conditionLabel, inlineCondition, weatherKind } from "./weather-codes";
import { CONDITIONS } from "./weather-i18n";

// A condition label has two jobs and they need two forms. Standing alone — under an icon, in a
// chip — it is capitalized. Dropped into a sentence ("it is {cond} in Berlin") it is not.
//
// The FAQ answers got this wrong in both directions at once, which is why a single rule could not
// fix it. Beach and city passed the label straight through, so every Latin-script language read
// "un temps Nuageux" / "mit Bewölkt". Airport and ski called .toLowerCase(), which is right
// everywhere except the language where the label is most often a noun: German shipped "bei nebel",
// "bei regen", "bei gewitter".
//
// So the test is not "lowercase it". It is: lowercase where the language lowercases, and leave
// German its nouns.

const CLEAR = 0;      // WMO 0  → kind "clear"   → adjective in German
const FOG = 45;       // WMO 45 → kind "fog"     → noun in German
const RAIN = 61;      // WMO 61 → kind "rain"    → noun in German
const THUNDER = 95;   // WMO 95 → kind "thunder" → noun in German

describe("inlineCondition", () => {
  it("maps the codes this test relies on to the kinds it assumes", () => {
    expect([weatherKind(CLEAR), weatherKind(FOG), weatherKind(RAIN), weatherKind(THUNDER)])
      .toEqual(["clear", "fog", "rain", "thunder"]);
  });

  it("lower-cases mid-sentence in Latin-script languages", () => {
    expect(inlineCondition(FOG, "en")).toBe("fog");
    expect(inlineCondition(FOG, "fr")).toBe("brouillard");
    expect(inlineCondition(FOG, "es")).toBe("niebla");
    expect(inlineCondition(FOG, "nl")).toBe("mist");
  });

  it("keeps German nouns capitalized — 'bei Nebel', never 'bei nebel'", () => {
    expect(inlineCondition(FOG, "de")).toBe("Nebel");
    expect(inlineCondition(RAIN, "de")).toBe("Regen");
    expect(inlineCondition(THUNDER, "de")).toBe("Gewitter");
  });

  it("still lower-cases the German labels that are adjectives", () => {
    expect(inlineCondition(CLEAR, "de")).toBe("klar");
    expect(inlineCondition(2, "de")).toBe("teils bewölkt");
  });

  it("lower-cases per locale, so Turkish I becomes ı and not i", () => {
    // "Açık" is safe either way; the rule matters the moment a label starts with I.
    expect(inlineCondition(CLEAR, "tr")).toBe("açık");
    expect("ILIK".toLocaleLowerCase("tr")).toBe("ılık"); // pins the behaviour we depend on
  });

  it("leaves scripts without case untouched", () => {
    for (const lang of ["ja", "zh", "ko", "ar", "fa", "el", "ru"]) {
      const standalone = conditionLabel("fog", lang);
      const inline = inlineCondition(FOG, lang);
      if (/^[Ͱ-ϿЀ-ӿ]/.test(standalone)) continue; // Greek/Cyrillic do have case
      expect(inline, `${lang} altered a caseless label`).toBe(standalone);
    }
  });

  it("never returns an empty string for any supported language", () => {
    const codes = [CLEAR, 2, 3, FOG, 51, RAIN, 71, THUNDER];
    for (const lang of Object.keys(CONDITIONS)) {
      for (const c of codes) {
        expect(inlineCondition(c, lang).length, `${lang}/${c} is empty`).toBeGreaterThan(0);
      }
    }
  });
});
