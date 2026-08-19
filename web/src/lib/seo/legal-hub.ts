// Localized <head> for the info/legal pages (about, contact, imprint, privacy, search). Each is a
// single page (no sub-routes), so — like the cities directory — a /<lang>/ twin can serve a native
// title with a self-canonical and a reciprocal hreflang cluster. Every string here already ships
// in all 33 languages (the short label + the page's own intro), so no new translations were added.
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { tstr } from "@/lib/i18n-server";
import { legalT } from "@/lib/legal-i18n";
import { localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";

type Source = "ui" | "legal";
interface LegalPage {
  path: string;
  titleKey: string;
  descKey: string;
  source: Source;
  ogEyebrow: string;
}

// Title = the localized short label the footer/nav already uses; description = the page's own
// localized intro paragraph. `source` picks the table (the UI strings vs the separate legal table).
export const LEGAL_PAGES: Record<string, LegalPage> = {
  about: { path: "/about", titleKey: "foot.about", descKey: "about.intro", source: "ui", ogEyebrow: "About" },
  contact: { path: "/contact", titleKey: "foot.contact", descKey: "contact.intro", source: "legal", ogEyebrow: "Contact" },
  imprint: { path: "/imprint", titleKey: "foot.imprint", descKey: "imprint.intro", source: "legal", ogEyebrow: "Imprint" },
  privacy: { path: "/privacy", titleKey: "foot.privacy", descKey: "privacy.intro", source: "legal", ogEyebrow: "Privacy" },
  // /search is intentionally noindex (a utility redirect surface), so localizing its title has no
  // SEO value — it is deliberately NOT localized or added to SEO_NATIVE.
};

const resolve = (source: Source, lang: string, key: string) => (source === "legal" ? legalT(lang, key) : tstr(lang, key));

// Meta descriptions truncate around 160 chars; the localized intros can run longer, so clamp.
function clampDesc(s: string): string {
  if (s.length <= 160) return s;
  const cut = s.slice(0, 157);
  const lastSpace = cut.lastIndexOf(" ");
  return `${cut.slice(0, lastSpace > 100 ? lastSpace : 157).trim()}…`;
}

/** Localized <head> for an info/legal page. Every SEO language is treated as translated (all keys
 *  ship in all 33), so each gets a self-canonical and a reciprocal hreflang cluster. */
export function legalHubMetadata(page: keyof typeof LEGAL_PAGES | string, lang: string): Metadata {
  const cfg = LEGAL_PAGES[page];
  if (!cfg) return {};
  const translated = lang !== "en" && lang !== "en-US";
  const title = resolve(cfg.source, lang, cfg.titleKey);
  const description = clampDesc(resolve(cfg.source, lang, cfg.descKey));
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${cfg.path}`;
  const images = ogCityImage(cfg.ogEyebrow, "", translated ? lang : "en", title, { kind: "brand" });
  return {
    title,
    description,
    alternates: { canonical, languages: localizedHreflang(cfg.path, SITE_URL, () => true) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang] ?? OG_LOCALE.en, type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
