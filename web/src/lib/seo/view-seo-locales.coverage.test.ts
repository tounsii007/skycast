import { describe, it, expect } from "vitest";
import { VIEW_SEO, viewIntro, viewFaqItems } from "./view-seo";
import { SEO_LANGS } from "./i18n-seo";

// Guards the app-view intro/FAQ localization (the VIEW_SEO registry merged from the per-view
// *-view-locales.ts files: fire, flood, solar, uv, wind-energy, forecast-confidence, new-views,
// pollen, air-quality, aviation, map, …). The failure mode is silent — a missing language falls
// back to English mid-page — so without this test a new view or a dropped language goes unnoticed.
// Every view that ships an English intro/FAQ must ship it in every SEO language, as real copy.

const LANGS = ["en", ...SEO_LANGS];
const VIEWS = Object.keys(VIEW_SEO);
const introViews = VIEWS.filter((k) => { const e = viewIntro(k, "en"); return !!(e && e.lead && e.lead.trim()); });
const faqViews = VIEWS.filter((k) => viewFaqItems(k, "en").length > 0);

describe("app-view (VIEW_SEO) intro/FAQ localization coverage", () => {
  it("has at least the known localized views registered", () => {
    // sanity floor so an accidental registry wipe is caught
    expect(introViews.length).toBeGreaterThanOrEqual(20);
  });

  it("every view with an English intro has a non-empty intro in every SEO language", () => {
    for (const k of introViews) {
      for (const l of LANGS) {
        const c = viewIntro(k, l);
        expect(c, `${k}/${l} intro`).toBeTruthy();
        expect(c!.lead.trim().length, `${k}/${l} lead`).toBeGreaterThan(0);
        expect(c!.groups.length, `${k}/${l} groups`).toBeGreaterThan(0);
      }
    }
  });

  it("every view with an English FAQ has a non-empty FAQ in every SEO language", () => {
    for (const k of faqViews) {
      for (const l of LANGS) {
        const f = viewFaqItems(k, l);
        expect(f.length, `${k}/${l} faq count`).toBeGreaterThan(0);
        expect(f[0].q.trim().length, `${k}/${l} q`).toBeGreaterThan(0);
        expect(f[0].a.trim().length, `${k}/${l} a`).toBeGreaterThan(0);
      }
    }
  });

  it("non-English/German intros are real translations, not the English text", () => {
    for (const k of introViews) {
      const en = viewIntro(k, "en")!.lead;
      for (const l of SEO_LANGS) {
        if (l === "de") continue; // DE is inline-canonical for some views; skip the leak check
        expect(viewIntro(k, l)!.lead, `${k}/${l} intro is English`).not.toBe(en);
      }
    }
  });
});
