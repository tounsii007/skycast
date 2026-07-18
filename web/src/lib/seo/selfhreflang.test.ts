import { describe, it, expect } from "vitest";
import { selfHreflang, pathHreflang } from "./i18n-seo";

const SITE = "https://weathervio.com";

// EN-only SEO pages (airport/beach/ski/event/compare/climate/faq/history/outdoor/
// records/news/countries/about/…) must still carry a valid self-referential hreflang
// (en + x-default) — NOT pathHreflang, which would advertise 29 /<lang>/ URLs that 404.
describe("selfHreflang (EN-only pages)", () => {
  it("emits only en + x-default, both pointing at the page's own canonical", () => {
    const h = selfHreflang(`${SITE}/airport-weather/fra`, SITE);
    expect(h).toEqual({ "x-default": `${SITE}/airport-weather/fra`, en: `${SITE}/airport-weather/fra` });
    expect(Object.keys(h)).toHaveLength(2);
  });

  it("accepts a site-relative path too", () => {
    expect(selfHreflang("/about", SITE)).toEqual({ "x-default": `${SITE}/about`, en: `${SITE}/about` });
  });

  it("never advertises /<lang>/ alternates (unlike pathHreflang)", () => {
    const self = selfHreflang(`${SITE}/ski-weather/zermatt`, SITE);
    expect(Object.keys(self).some((k) => k !== "en" && k !== "x-default")).toBe(false);
    // contrast: the localized helper DOES add language URLs
    expect(Object.keys(pathHreflang("/weather/x", SITE)).length).toBeGreaterThan(20);
  });
});
