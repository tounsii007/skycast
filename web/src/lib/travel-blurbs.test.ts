import { describe, it, expect } from "vitest";
import { localizedBlurb } from "./travel-blurbs";
import { BLURB_AR } from "./travel-blurbs-data";

describe("localizedBlurb — Arabic travel-card taglines", () => {
  it("translates known MENA blurbs to Arabic", () => {
    expect(localizedBlurb("Ancient rock city", "ar")).toBe("مدينة صخرية قديمة");
    expect(localizedBlurb("Red Sea resort", "ar")).toBe("منتجع البحر الأحمر");
  });

  it("falls back to English for locales/blurbs without a translation", () => {
    expect(localizedBlurb("Ancient rock city", "de")).toBe("Ancient rock city");
    expect(localizedBlurb("Some unlisted blurb", "ar")).toBe("Some unlisted blurb");
    expect(localizedBlurb(undefined, "ar")).toBe("");
  });

  it("every Arabic blurb is Arabic script, non-reversed, with Western digits only", () => {
    for (const [en, ar] of Object.entries(BLURB_AR)) {
      expect(/[؀-ۿ]/.test(ar), `${en} not Arabic`).toBe(true);
      expect(/[ةى][ء-ي]/.test(ar), `${en} reversed`).toBe(false);
      expect(/[٠-٩۰-۹]/.test(ar), `${en} eastern digits`).toBe(false);
    }
  });
});
