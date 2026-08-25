import { describe, it, expect } from "vitest";
import { OUTDOOR_HUB_EN, OUTDOOR_HUB_LOCALES, outdoorHubStr, hasOutdoorHubLocale } from "./outdoor-hub-locales";
import { SEO_LANGS } from "./i18n-seo";
import { titleWidth, TITLE_BODY_BUDGET } from "./title-clamp";

/** Same contract as the airport hub next door: native in every SEO language, or the /<lang> twin
 *  is not advertised in hreflang. Kept as its own file because the copy is hand-authored. */
const KEYS = Object.keys(OUTDOOR_HUB_EN);

describe("outdoor hub locale coverage", () => {
  it("every SEO language has the full native key set", () => {
    for (const lang of SEO_LANGS) {
      const d = OUTDOOR_HUB_LOCALES[lang];
      expect(d, `${lang} present`).toBeTruthy();
      for (const k of KEYS) expect(d![k], `${lang}.${k}`).toBeTruthy();
    }
  });

  it("no language silently reuses the English string", () => {
    for (const lang of SEO_LANGS) {
      for (const k of KEYS) expect(OUTDOOR_HUB_LOCALES[lang]![k], `${lang}.${k} is still English`).not.toBe(OUTDOOR_HUB_EN[k]);
    }
  });

  it("fits the SERP row in every language", () => {
    for (const lang of ["en", ...SEO_LANGS]) {
      const t = outdoorHubStr(lang, "hubMetaTitle");
      expect(titleWidth(t), `${lang} title (${t})`).toBeLessThanOrEqual(TITLE_BODY_BUDGET);
      expect(outdoorHubStr(lang, "hubMetaDesc").length, `${lang} description`).toBeLessThanOrEqual(160);
    }
  });

  it("carries no placeholders — the hub names no city", () => {
    for (const lang of ["en", ...SEO_LANGS]) {
      for (const k of KEYS) expect(outdoorHubStr(lang, k), `${lang}.${k}`).not.toMatch(/\{[a-zA-Z]+\}/);
    }
  });

  it("falls back to English for an unknown language, and gates hreflang honestly", () => {
    expect(outdoorHubStr("xx", "hubMetaTitle")).toBe(OUTDOOR_HUB_EN.hubMetaTitle);
    expect(hasOutdoorHubLocale("de")).toBe(true);
    expect(hasOutdoorHubLocale("en")).toBe(false);
  });
});
