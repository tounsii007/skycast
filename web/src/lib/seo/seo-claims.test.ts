import { describe, expect, it } from "vitest";
import { SEO_LANGS } from "./i18n-seo";
import { localizedViewMetadata } from "./app-view-meta";
import { FORECAST_OUTLOOK_COPY } from "./forecast-outlook-copy";
import { lrStr } from "./longrange-locales";
import { tstr } from "../i18n-server";
import { viewIntro, viewFaqItems, viewApp } from "./view-seo";

describe("search promises in every published language", () => {
  for (const lang of ["en" as const, ...SEO_LANGS]) {
    it(`${lang}: the long-range heading and snippet do not promise unavailable fixed periods`, () => {
      const meta = localizedViewMetadata({ view: "longrange", lang, titleKey: "page.longrangeTitle", descKey: "page.longrangeDesc", path: "/long-range-forecast" });
      expect(tstr(lang, "page.longrangeTitle")).not.toMatch(/35/);
      expect(tstr(lang, "page.longrangeDesc")).toBe(FORECAST_OUTLOOK_COPY[lang]);
      expect(JSON.stringify(meta)).not.toMatch(/35|undefined|\{(?:days|city)\}/);
      const summary = lrStr(lang, "summaryBase", { city: "Berlin", country: "Germany", days: 10, forecastTo: "8 Dec" });
      expect(summary).toContain("10");
      expect(summary).not.toContain("16");
      expect(summary).not.toContain("{days}");
      const intro = viewIntro("longrange", lang)!;
      expect(intro.lead).toBe(FORECAST_OUTLOOK_COPY[lang]);
      expect(JSON.stringify([intro, viewFaqItems("longrange", lang), viewApp("longrange")])).not.toContain("35");
    });
    it(`${lang}: model aviation guidance does not advertise an official METAR/TAF feed`, () => {
      const meta = localizedViewMetadata({ view: "aviation", lang, titleKey: "page.flightTitle", descKey: "page.flightDesc", metaTitleView: "flight", path: "/aviation-weather" });
      expect(JSON.stringify(meta.title)).not.toMatch(/METAR|TAF/);
      expect(JSON.stringify(meta.title)).not.toContain("page.flightTitle");
    });
  }
});
