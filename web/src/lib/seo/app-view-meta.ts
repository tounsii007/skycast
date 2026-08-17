import type { Metadata } from "next";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { SEO_LANGS, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { isViewTranslated } from "@/lib/seo/view-seo";
import { tstr } from "@/lib/i18n-server";
import { viewMetaTitle } from "@/lib/seo/view-meta-titles";
import { viewOgKind } from "@/lib/seo/view-og-kind";
import type { OgKind } from "@/lib/seo/og-kind";

/**
 * Metadata for a LOCALIZED app-view route (/<lang>/<view>) and its English x-default
 * (/<view>). Mirrors the maps /<lang>/maps/<layer> policy exactly:
 *   - a NATIVELY translated /<lang>/<view> gets a SELF-canonical → it is indexed as its
 *     own localized page;
 *   - an untranslated one canonicalises back to the English /<view> → Google never
 *     indexes duplicate English content under a foreign prefix;
 *   - the hreflang cluster lists en + x-default + every SEO language whose intro AND FAQ
 *     are natively translated, so the mapping is reciprocal and complete.
 * Title/description come from the i18n table (page.<view>Title/Desc) in the effective
 * language, so the localized route ships a localized <title> and OG card.
 */
export function localizedViewMetadata(opts: {
  view: string;
  lang: string;
  titleKey?: string;
  descKey?: string;
  path: string;
  ogEyebrow?: string;
  ogSubtitle?: string;
  /** Override the "is this language natively translated?" test. Defaults to the
   *  VIEW_SEO-backed isViewTranslated(view, lang). Views that live outside VIEW_SEO
   *  (e.g. /pro, whose copy is in pro-faq) pass their own predicate. */
  isTranslated?: (lang: string) => boolean;
  /** Dynamic title/description for parameterised views (per-country /outlook/<cc>,
   *  per-pair /compare/<a-vs-b>): called with the EFFECTIVE language (the route language
   *  when translated, else "en") so the returned string is already in the right language.
   *  Takes precedence over titleKey/descKey. */
  titleFor?: (effLang: string) => string;
  descFor?: (effLang: string) => string;
  /**
   * Use the longer `<title>` from VIEW_META_TITLES for this view — the heading keeps `titleKey`.
   *
   * An H1 reading "Hourly Forecast" is right on the page but wastes half of Google's ~60-character
   * window as a result. A language with no entry keeps its own translated title, so this never
   * leaks English into a localized route.
   */
  metaTitleView?: string;
  /** Card identity (accent + pictogram) for this view's social card. Defaults to the kind
   *  VIEW_OG_KIND maps the `view` key to, so the 44 call sites needed no change. */
  ogKind?: OgKind;
}): Metadata {
  const { view, lang, titleKey, descKey, path } = opts;
  const nativelyTranslated = opts.isTranslated ?? ((l: string) => isViewTranslated(view, l));
  const translated = lang !== "en" && lang !== "en-US" && nativelyTranslated(lang);
  const effLang = translated ? lang : "en";
  const title = opts.titleFor ? opts.titleFor(effLang) : tstr(effLang, titleKey ?? "");
  const description = opts.descFor ? opts.descFor(effLang) : tstr(effLang, descKey ?? "");
  const canonical = translated ? `${SITE_URL}/${lang}${path}` : `${SITE_URL}${path}`;

  const languages: Record<string, string> = { "x-default": `${SITE_URL}${path}`, en: `${SITE_URL}${path}` };
  for (const l of SEO_LANGS) if (nativelyTranslated(l)) languages[l] = `${SITE_URL}/${l}${path}`;

  const ogLocale = OG_LOCALE[effLang as PageLang] ?? OG_LOCALE.en;
  const images = opts.ogEyebrow
    ? [
        {
          url: `${SITE_URL}/og/view?eyebrow=${encodeURIComponent(opts.ogEyebrow)}&title=${encodeURIComponent(title)}${opts.ogSubtitle ? `&subtitle=${encodeURIComponent(opts.ogSubtitle)}` : ""}&k=${viewOgKind(view, opts.ogKind)}`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ]
    : undefined;

  // Snippet title where this language has one; otherwise the view's own translated title.
  const metaTitle = (opts.metaTitleView ? viewMetaTitle(effLang, opts.metaTitleView) : null) ?? title;

  // The root layout appends " — Weathervio" to every page title. That is 13 characters, and
  // Google shows roughly 60: on the long three-part snippet titles the German and Polish
  // wordings run to 84-100 characters, so the brand was never displayed anyway — it only
  // pushed real words out of the visible part ("Thermik- & Gleitschirm-Vorhersage — Thermik-
  // Obergrenze, Wolke…"). Above the threshold, opt out of the template and keep the words.
  // Short titles keep the suffix: they have room, and the brand helps recognition.
  const BRAND_SUFFIX_BUDGET = 52;

  return {
    title: metaTitle.length > BRAND_SUFFIX_BUDGET ? { absolute: metaTitle } : metaTitle,
    description,
    alternates: { canonical, languages },
    openGraph: { title, description, url: canonical, siteName: SITE_NAME, type: "website", locale: ogLocale, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
