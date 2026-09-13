import { describe, it, expect } from "vitest";
import { localizedViewMetadata } from "./app-view-meta";
import { isViewTranslated } from "./view-seo";
import { SEO_LANGS } from "./i18n-seo";
import { SITE_URL } from "@/lib/site";
import { tstr } from "@/lib/i18n-server";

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

// The page.<view>Desc keys are ALSO the visible subtitle (PageHeading reads them itself), so their
// length is chosen for the page. A live audit measured 169–271 characters on these hubs; the META
// copy must fit 160 in every language while the subtitle keeps every word.
const SUBTITLE_KEYS = [
  "page.outlookDesc", "page.climateDesc", "page.travelDesc", "page.longrangeDesc", "page.flightDesc",
  "page.severeDesc", "page.airQualityDesc", "page.floodRiskDesc", "page.riverWeatherDesc",
  "page.historyDesc", "page.mapDesc", "page.hourlyDesc", "page.copilotDesc", "page.proDesc",
] as const;

describe("localizedViewMetadata — the meta description fits, the subtitle does not change", () => {
  it("every hub description is at most 160 characters in every language", () => {
    for (const key of SUBTITLE_KEYS) {
      for (const lang of ["en", ...SEO_LANGS]) {
        const m = localizedViewMetadata({ view: "x", lang, titleKey: "page.mapTitle", descKey: key, path: "/x", isTranslated: () => true });
        const d = m.description as string;
        expect(d.length, `${lang} ${key}`).toBeLessThanOrEqual(160);
        expect(m.openGraph!.description, `${lang} ${key} og`).toBe(d);
      }
    }
  });

  it("a description that fits is passed through untouched", () => {
    for (const lang of ["en", ...SEO_LANGS]) {
      const raw = tstr(lang, "page.hourlyDesc");
      if (raw.length > 160) continue;
      const m = localizedViewMetadata({ view: "x", lang, titleKey: "page.hourlyTitle", descKey: "page.hourlyDesc", path: "/x", isTranslated: () => true });
      expect(m.description, lang).toBe(raw);
    }
  });

  it("fits a long dynamic description (descFor) at a sentence boundary, never mid-word", () => {
    const long =
      "Long-term climate risk for any place on Earth: heat, tropical nights, drought, flooding, wildfire and sea-level rise, each scored for today. " +
      "Every hazard is projected to 2050 with regionally downscaled CMIP6 climate models.";
    const m = localizedViewMetadata({ view: "x", lang: "en", titleFor: () => "T", descFor: () => long, path: "/x" });
    expect(m.description).toBe(long.slice(0, long.indexOf("today.") + "today.".length));
  });
});
