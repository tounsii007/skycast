import { describe, it, expect } from "vitest";
import { variantStrings, hasVariantLocale, FORECAST_VARIANTS } from "./forecast-variant";
import { VARIANT_TEMPLATES } from "./variant-locales";
import { TRANSLATION_LANGS } from "./i18n-seo";

describe("forecast-variant templates (all languages)", () => {
  it("keeps the English output byte-identical to the original copy", () => {
    const en = variantStrings("en");
    expect(en.h1.tomorrow("Dubai")).toBe("Weather in Dubai Tomorrow");
    expect(en.h1.weekend("Dubai")).toBe("Weekend Weather in Dubai");
    expect(en.h1.hourly("Dubai")).toBe("Hourly Weather in Dubai");
    expect(en.metaTitle.tomorrow("Dubai")).toBe("Dubai Weather Tomorrow — Hourly Forecast");
    expect(en.tomorrowLead("Dubai", "UAE", "clear", "28–39°C", "0")).toBe(
      "Tomorrow in Dubai, UAE: clear, 28–39°C, 0% chance of precipitation.",
    );
    expect(en.weekendDay("Sat", "20–25°C", "sunny")).toBe("Sat 20–25°C, sunny");
    expect(en.hourlyLead("Dubai", "UAE", "33°C", "clear")).toContain("Currently 33°C and clear");
  });

  it("covers every SEO language (so variant routes never fall back to English)", () => {
    for (const lang of TRANSLATION_LANGS) {
      expect(hasVariantLocale(lang), `variant locale ${lang}`).toBe(true);
    }
    expect(hasVariantLocale("en")).toBe(true);
    expect(hasVariantLocale("xx")).toBe(false);
  });

  it("every language renders all variants, interpolates and diverges from English", () => {
    const en = variantStrings("en");
    for (const lang of Object.keys(VARIANT_TEMPLATES)) {
      const d = variantStrings(lang);
      for (const v of FORECAST_VARIANTS) {
        expect(d.h1[v]("Tokyo"), `${lang}.h1.${v}`).toContain("Tokyo");
        expect(d.metaDesc[v]("Tokyo", "Japan")).not.toContain("{"); // no stray placeholder
      }
      const lead = d.tomorrowLead("Tokyo", "Japan", "x", "1–2°C", "5");
      expect(lead).toContain("Tokyo");
      expect(lead).not.toContain("{");
      if (lang !== "en") expect(d.h1.tomorrow("Tokyo")).not.toBe(en.h1.tomorrow("Tokyo"));
    }
  });
});
