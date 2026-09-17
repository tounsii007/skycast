import { describe, it, expect } from "vitest";
import { ps } from "./i18n-seo-pages";
import { fitMetaDesc } from "./meta-description";
import { TRANSLATION_LANGS, type PageLang } from "./i18n-seo";

/**
 * Region hub meta description (/weather/<country>/<region>), ratchet from 17.09.2026.
 *
 * Bing Webmaster flagged region hubs as "meta description too short": the old template ("current
 * conditions and the 16-day forecast for every city in the region") rendered 84–99 characters in
 * 17 languages with a short name like "Sud, Haiti" — and it also overstated the page, which lists
 * up to 80 cities. The rewrite went through a draft, two independent reviewers per language and a
 * reconciliation round. Bing counts characters, so CJK has its own, lower floor.
 */
const CJK = new Set(["zh", "ja", "ko"]);
const LANGS: PageLang[] = ["en", ...TRANSLATION_LANGS];

describe("region.metaDesc", () => {
  for (const lang of LANGS) {
    it(`${lang}: long enough with a short name, within 160 with a long one`, () => {
      const short = ps(lang, "region.metaDesc", { region: "Sud", country: "Haiti" });
      expect(short.length, short).toBeGreaterThanOrEqual(CJK.has(lang) ? 70 : 100);
      const long = fitMetaDesc(ps(lang, "region.metaDesc", { region: "Mecklenburg-Vorpommern", country: "Deutschland" }));
      expect(long.length, long).toBeLessThanOrEqual(160);
      expect(short).not.toMatch(/every city in the region/);
    });
  }
});
