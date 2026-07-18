import { describe, it, expect } from "vitest";
import { localizedViewMetadata } from "./app-view-meta";
import { isViewTranslated } from "./view-seo";
import { SEO_LANGS } from "./i18n-seo";
import { tstr } from "@/lib/i18n-server";
import { SITE_URL } from "@/lib/site";

const interp = (s: string, p: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");

describe("outlook — hub + per-country localized metadata", () => {
  it("outlook is natively translated in every SEO language (full cluster)", () => {
    for (const l of SEO_LANGS) expect(isViewTranslated("outlook", l), l).toBe(true);
  });

  it("bare hub: self-canonical /<lang>/outlook, English x-default /outlook", () => {
    const de = localizedViewMetadata({ view: "outlook", lang: "de", titleKey: "page.outlookTitle", descKey: "page.outlookDesc", path: "/outlook" });
    const en = localizedViewMetadata({ view: "outlook", lang: "en", titleKey: "page.outlookTitle", descKey: "page.outlookDesc", path: "/outlook" });
    expect(de.alternates!.canonical).toBe(`${SITE_URL}/de/outlook`);
    expect(en.alternates!.canonical).toBe(`${SITE_URL}/outlook`);
  });

  it("per-country: titleFor is evaluated per effective language + self-canonical /<lang>/outlook/<cc>", () => {
    const country = (l: string) => (l === "de" ? "Deutschland" : "Germany");
    const meta = (lang: string) =>
      localizedViewMetadata({
        view: "outlook",
        lang,
        path: "/outlook/de",
        titleFor: (l) => interp(tstr(l, "outlook.countryTitle"), { country: country(l) }),
        descFor: (l) => interp(tstr(l, "outlook.countryDesc"), { country: country(l) }),
      });
    const de = meta("de");
    const en = meta("en");
    expect(de.alternates!.canonical).toBe(`${SITE_URL}/de/outlook/de`);
    expect(en.alternates!.canonical).toBe(`${SITE_URL}/outlook/de`);
    // The title is interpolated with the (effective-language) country name.
    expect(String(de.title)).toContain("Deutschland");
    expect(String(en.title)).toContain("Germany");
    expect(String(de.title)).not.toContain("{country}"); // placeholder resolved
  });

  it("per-country cluster is reciprocal and covers every SEO language", () => {
    const langs = (localizedViewMetadata({ view: "outlook", lang: "en", path: "/outlook/de", titleFor: () => "x", descFor: () => "y" }).alternates!.languages) as Record<string, string>;
    expect(langs["x-default"]).toBe(`${SITE_URL}/outlook/de`);
    for (const l of SEO_LANGS) expect(langs[l], l).toBe(`${SITE_URL}/${l}/outlook/de`);
  });
});
