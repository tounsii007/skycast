import { describe, it, expect } from "vitest";
import { localizedViewMetadata } from "./app-view-meta";
import { isViewTranslated } from "./view-seo";
import { SEO_LANGS } from "./i18n-seo";
import { SITE_URL } from "@/lib/site";

// The app-views migrated to localized SSR + reciprocal hreflang (app/(intl)/[lang]/<view>).
const MIGRATED = ["hourly", "longrange", "severe", "aviation", "travel", "copilot", "map"] as const;

function langs(view: string, lang: string) {
  const m = localizedViewMetadata({ view, lang, titleKey: `page.${view}Title`, descKey: `page.${view}Desc`, path: `/${view}` });
  return m.alternates!.languages as Record<string, string>;
}
function canonical(view: string, lang: string) {
  const m = localizedViewMetadata({ view, lang, titleKey: `page.${view}Title`, descKey: `page.${view}Desc`, path: `/${view}` });
  return m.alternates!.canonical as string;
}

describe("isViewTranslated", () => {
  it("treats en / en-US as always translated", () => {
    expect(isViewTranslated("hourly", "en")).toBe(true);
    expect(isViewTranslated("hourly", "en-US")).toBe(true);
  });
  it("reports every migrated view as natively translated in every SEO language", () => {
    for (const view of MIGRATED) {
      for (const l of SEO_LANGS) {
        expect(isViewTranslated(view, l), `${view}/${l}`).toBe(true);
      }
    }
  });
  it("returns false for an unknown view", () => {
    expect(isViewTranslated("does-not-exist", "de")).toBe(false);
  });
});

describe("localizedViewMetadata — canonical policy (maps pattern)", () => {
  it("self-canonicalises a translated /<lang>/<view>", () => {
    expect(canonical("hourly", "de")).toBe(`${SITE_URL}/de/hourly`);
    expect(canonical("severe", "fr")).toBe(`${SITE_URL}/fr/severe`);
  });
  it("keeps the English x-default canonical for the un-prefixed view", () => {
    expect(canonical("hourly", "en")).toBe(`${SITE_URL}/hourly`);
  });
  it("folds an UNtranslated language back to the English canonical (no duplicate)", () => {
    // Force the untranslated branch via the predicate override.
    const m = localizedViewMetadata({ view: "hourly", lang: "de", titleKey: "page.hourlyTitle", descKey: "page.hourlyDesc", path: "/hourly-weather", isTranslated: () => false });
    expect(m.alternates!.canonical).toBe(`${SITE_URL}/hourly-weather`);
  });
});

describe("localizedViewMetadata — reciprocal hreflang cluster", () => {
  it("emits x-default + en at the un-prefixed URL", () => {
    const l = langs("hourly", "de");
    expect(l["x-default"]).toBe(`${SITE_URL}/hourly`);
    expect(l["en"]).toBe(`${SITE_URL}/hourly`);
  });
  it("maps every translated SEO language to its /<lang>/<view> URL", () => {
    const l = langs("hourly", "en");
    for (const lang of SEO_LANGS) {
      expect(l[lang], `cluster missing ${lang}`).toBe(`${SITE_URL}/${lang}/hourly`);
    }
  });
  it("is IDENTICAL from the en x-default and any localized twin (reciprocity)", () => {
    for (const view of MIGRATED) {
      const fromEn = langs(view, "en");
      const fromDe = langs(view, "de");
      expect(fromDe).toEqual(fromEn);
    }
  });
  it("cluster size = 2 (x-default+en) + all translated SEO langs", () => {
    const l = langs("map", "en");
    // every SEO lang is translated for the migrated views → full cluster
    expect(Object.keys(l).length).toBe(2 + SEO_LANGS.length - (SEO_LANGS.includes("en" as never) ? 1 : 0));
  });
});

describe("localizedViewMetadata — localized title/description", () => {
  it("uses the route-language title for a translated twin, English for the x-default", () => {
    const de = localizedViewMetadata({ view: "hourly", lang: "de", titleKey: "page.hourlyTitle", descKey: "page.hourlyDesc", path: "/hourly-weather" });
    const en = localizedViewMetadata({ view: "hourly", lang: "en", titleKey: "page.hourlyTitle", descKey: "page.hourlyDesc", path: "/hourly-weather" });
    expect(typeof de.title).toBe("string");
    expect(de.title).not.toBe(en.title); // DE title differs from EN
    expect(de.openGraph!.url).toBe(`${SITE_URL}/de/hourly-weather`);
    expect(en.openGraph!.url).toBe(`${SITE_URL}/hourly-weather`);
  });
});
