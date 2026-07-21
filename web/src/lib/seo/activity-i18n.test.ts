import { describe, it, expect } from "vitest";
import { activityStrings, activityName, hasActivityLocale } from "./activity-i18n";
import { ACTIVITY_TEMPLATES } from "./activity-locales";
import { TRANSLATION_LANGS } from "./i18n-seo";
import type { Activity } from "./activity-score";

const ACTS: Activity[] = ["hiking", "running", "cycling", "camping", "grilling"];

describe("activity-i18n templates (all languages)", () => {
  it("keeps the English output byte-identical to the original copy", () => {
    const en = activityStrings("en");
    expect(en.h1("Hiking")).toBe("Best Weather for Hiking Right Now");
    expect(en.title("Hiking")).toBe("Best Weather for Hiking Right Now — Live City Ranking");
    expect(en.crumbHome).toBe("Home");
    expect(en.band.excellent).toBe("Excellent");
    expect(en.summaryBest("hiking", "Tokyo", "88")).toContain("Tokyo");
    expect(en.summaryBest("hiking", "Tokyo", "88")).toContain("88/100");
    expect(activityName("en", "hiking")).toBe("Hiking");
  });

  it("covers every SEO language (routes never fall back to English)", () => {
    for (const lang of TRANSLATION_LANGS) expect(hasActivityLocale(lang), `activity locale ${lang}`).toBe(true);
    expect(hasActivityLocale("en")).toBe(true);
    expect(hasActivityLocale("xx")).toBe(false);
  });

  it("every language interpolates without stray placeholders and diverges from English", () => {
    const en = activityStrings("en");
    for (const lang of Object.keys(ACTIVITY_TEMPLATES)) {
      const d = activityStrings(lang);
      for (const a of ACTS) expect(activityName(lang, a), `${lang} name.${a}`).toBeTruthy();
      const s = d.summaryBest(activityName(lang, "hiking"), "Tokyo", "88");
      expect(s).toContain("Tokyo");
      expect(s).not.toContain("{");
      expect(d.band.excellent.trim()).not.toBe("");
      if (lang !== "en") expect(d.h1(activityName(lang, "hiking"))).not.toBe(en.h1("Hiking"));
    }
  });
});
