import { describe, it, expect } from "vitest";
import { CopilotL10n } from "@/lib/copilot-i18n";

/** Every language the copilot ships, mirroring the POLLEN/POLLEN_TYPES tables. */
const LANGS = [
  "en","de","fr","es","it","pt","nl","pl","ru","uk","ro","el","cs","sk","hu","sv","da","fi",
  "nb","bg","hr","sl","lt","lv","et","ca","is","tr","ar","fa","ja","zh","ko","vi",
];
const ALLERGENS = ["grass", "birch", "mugwort", "ragweed", "olive", "alder"];

describe("pollenType — allergen names are localized (regression)", () => {
  // The copilot used to emit the hard-coded English genus into every language, so the German
  // dashboard read "Mugwort Pollen: Niedrig" — the level and the surrounding noun were
  // translated, the plant was not. Values mirror `pollen.type.*` in lib/seo/i18n-seo-pages.ts,
  // so the copilot and the pollen pages now name the same allergen the same way.
  it("translates the allergen, not just the level", () => {
    expect(new CopilotL10n("de").pollenType("mugwort")).toBe("Beifuß");
    expect(new CopilotL10n("fr").pollenType("ragweed")).toBe("Ambroisie");
    expect(new CopilotL10n("pl").pollenType("birch")).toBe("Brzoza");
    expect(new CopilotL10n("ja").pollenType("grass")).toBe("イネ科");
  });

  it("resolves every allergen in every shipped language (never echoes the key)", () => {
    const missing = LANGS.flatMap((lang) => {
      const l = new CopilotL10n(lang);
      return ALLERGENS.filter((k) => l.pollenType(k) === k).map((k) => `${lang}/${k}`);
    });
    expect(missing).toEqual([]);
  });

  // The specific failure being guarded: a non-Latin locale silently serving English.
  it("does not leave English text in non-Latin locales", () => {
    for (const lang of ["ru", "el", "ar", "fa", "ja", "zh", "ko"]) {
      const l = new CopilotL10n(lang);
      for (const k of ALLERGENS) {
        expect(l.pollenType(k), `${lang}/${k}`).not.toMatch(/^[A-Za-z]+$/);
      }
    }
  });

  it("falls back to English for an unknown language rather than throwing", () => {
    expect(new CopilotL10n("xx").pollenType("mugwort")).toBe("Mugwort");
  });
});
