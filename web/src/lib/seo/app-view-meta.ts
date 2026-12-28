import type { Metadata } from "next";
import { SITE_URL, SITE_NAME } from "@/lib/site";
import { SEO_LANGS, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { isViewTranslated } from "@/lib/seo/view-seo";
import { tstr } from "@/lib/i18n-server";
import { viewMetaTitle } from "@/lib/seo/view-meta-titles";
import { viewOgKind } from "@/lib/seo/view-og-kind";
import { titleWidth, TITLE_BODY_BUDGET } from "@/lib/seo/title-clamp";
import { fitMetaDesc } from "@/lib/seo/meta-description";
import type { OgKind } from "@/lib/seo/og-kind";
import { viewSocialCopy } from "@/lib/seo/view-social-copy";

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
  /**
   * This metadata belongs to a LAYOUT that has child routes under it.
   *
   * Next resolves a plain-string title in a layout against the root template for that segment,
   * but leaves the children with no template at all — so every per-city page beneath ships
   * without the brand. Set this and the layout re-declares the template for its subtree.
   */
  hasChildren?: boolean;
  /** Card identity (accent + pictogram) for this view's social card. Defaults to the kind
   *  VIEW_OG_KIND maps the `view` key to, so the 44 call sites needed no change. */
  ogKind?: OgKind;
}): Metadata {
  const { view, lang, titleKey, descKey, path } = opts;
  const nativelyTranslated = opts.isTranslated ?? ((l: string) => isViewTranslated(view, l));
  const translated = lang !== "en" && lang !== "en-US" && nativelyTranslated(lang);
  const effLang = translated ? lang : "en";
  const title = opts.titleFor ? opts.titleFor(effLang) : tstr(effLang, titleKey ?? "");
  // The description key is usually ALSO the visible subtitle under the H1 (PageHeading reads the
  // same key itself, client-side), so its length is chosen for the page — and 190–270 characters
  // were measured live on /climate-risk, /weather-map-forecast, /climate and /travel-weather. Fit
  // the META copy only, at a sentence boundary; the subtitle on the page is untouched.
  const description = fitMetaDesc(opts.descFor ? opts.descFor(effLang) : tstr(effLang, descKey ?? ""));
  const canonical = translated ? `${SITE_URL}/${lang}${path}` : `${SITE_URL}${path}`;

  const languages: Record<string, string> = { "x-default": `${SITE_URL}${path}`, en: `${SITE_URL}${path}` };
  for (const l of SEO_LANGS) if (nativelyTranslated(l)) languages[l] = `${SITE_URL}/${l}${path}`;

  const ogLocale = OG_LOCALE[effLang as PageLang] ?? OG_LOCALE.en;
  const socialCopy = effLang === "en"
    ? { eyebrow: opts.ogEyebrow ?? "", subtitle: opts.ogSubtitle ?? "" }
    : viewSocialCopy(view, effLang, title);
  const images = opts.ogEyebrow
    ? [
        {
          url: `${SITE_URL}/og/view?eyebrow=${encodeURIComponent(socialCopy.eyebrow)}&title=${encodeURIComponent(title)}${socialCopy.subtitle ? `&subtitle=${encodeURIComponent(socialCopy.subtitle)}` : ""}&k=${viewOgKind(view, opts.ogKind)}`,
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
  //
  // The threshold is titleWidth against TITLE_BODY_BUDGET, not `.length` against a restated 52,
  // and both halves of that mattered:
  //
  //  • `.length` counts a CJK ideograph as ONE where titleWidth — the measure clampTitle,
  //    TITLE_BUDGET and every length test in this repo use — counts two. So the gate never fired
  //    for Japanese or Korean: /ja/climate-risk has length 46 and WIDTH 75, kept the brand, and
  //    shipped 13 columns past the SERP line while 32 other languages correctly dropped it.
  //  • 52 + TITLE_SUFFIX_WIDTH (13) is 65, which is past TITLE_BUDGET (62). A body between 50
  //    and 52 therefore kept the brand and shipped at 63-65 — measured live on /travel-weather
  //    in es (63), fr (65), pt, fi, ar, sl and sk.
  //
  // TITLE_BODY_BUDGET is by definition "what fits once the suffix is reserved", so deriving the
  // gate from it makes the two numbers impossible to drift apart.
  const brandFits = titleWidth(metaTitle) <= TITLE_BODY_BUDGET;

  // A LAYOUT that owns child routes must re-declare the template, not just its own title. Next
  // resolves a plain string title in a layout against the root template for that segment but
  // leaves the CHILDREN with no template at all — so every per-city page under it ships without
  // the brand. That was found once, fixed in weather-map-forecast/layout.tsx alone, and never
  // generalised; nine sibling layouts still strip it, which is why /pollen/germany/berlin shipped
  // 47 columns and no brand while /de/pollen/germany/berlin (no such layout) shipped 57 with one.
  // The brand must NOT be pasted onto `default` by hand: the docs are explicit that a layout's
  // `title.default` "will augment title.template from the closest parent segment", so the root
  // template appends it too — measured, that shipped "Pollen Forecast — Weathervio — Weathervio".
  //
  // `AbsoluteTemplateString` is the shape that says both things at once, and it is a documented
  // type, not a trick: `absolute` gives THIS segment a title that ignores the parent template,
  // `template` is what the CHILD segments inherit. So a hub too wide for the brand still drops
  // it, while every per-city page beneath it keeps one.
  if (opts.hasChildren) {
    return {
      title: brandFits
        ? { default: metaTitle, template: `%s — ${SITE_NAME}` }
        : { absolute: metaTitle, template: `%s — ${SITE_NAME}` },
      description,
      alternates: { canonical, languages },
      openGraph: { title, description, url: canonical, siteName: SITE_NAME, type: "website", locale: ogLocale, images },
      twitter: { card: "summary_large_image", title, description, images },
    };
  }

  return {
    title: brandFits ? metaTitle : { absolute: metaTitle },
    description,
    alternates: { canonical, languages },
    openGraph: { title, description, url: canonical, siteName: SITE_NAME, type: "website", locale: ogLocale, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
