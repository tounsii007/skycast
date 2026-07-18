import { describe, it, expect } from "vitest";
import { hasProLocale } from "./pro-faq";
import { localizedViewMetadata } from "./seo/app-view-meta";
import { SEO_LANGS } from "./seo/i18n-seo";
import { SITE_URL } from "@/lib/site";

const proMeta = (lang: string) =>
  localizedViewMetadata({ view: "pro", lang, titleKey: "page.proTitle", descKey: "page.proDesc", path: "/pro", isTranslated: hasProLocale });

describe("hasProLocale", () => {
  it("is true for en/en-US and every SEO language (/pro is fully translated)", () => {
    expect(hasProLocale("en")).toBe(true);
    expect(hasProLocale("en-US")).toBe(true);
    for (const l of SEO_LANGS) expect(hasProLocale(l), l).toBe(true);
  });
  it("is false for an unsupported language", () => {
    expect(hasProLocale("xx")).toBe(false);
  });
});

describe("/pro localized metadata (predicate-driven)", () => {
  it("self-canonicalises a translated /<lang>/pro", () => {
    expect(proMeta("de").alternates!.canonical).toBe(`${SITE_URL}/de/pro`);
  });
  it("keeps /pro as the English x-default canonical", () => {
    expect(proMeta("en").alternates!.canonical).toBe(`${SITE_URL}/pro`);
  });
  it("emits a reciprocal cluster covering every SEO language", () => {
    const l = proMeta("en").alternates!.languages as Record<string, string>;
    expect(l["x-default"]).toBe(`${SITE_URL}/pro`);
    for (const lang of SEO_LANGS) expect(l[lang], lang).toBe(`${SITE_URL}/${lang}/pro`);
  });
});
