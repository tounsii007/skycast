import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import { BCP47, SEO_LANGS, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { clampTitle } from "@/lib/seo/title-clamp";
import { widgetCopy } from "@/lib/seo/widget-locales";
import { jsonLdScript, trailLd, webPageLd } from "@/lib/seo/jsonld";
import { localizedCity } from "@/lib/place-i18n";
import { tstr } from "@/lib/i18n-server";
import { conditionLabel } from "@/lib/weather-codes";
import { WeatherWidgetBuilder } from "./WeatherWidgetBuilder";
import { HOME_EXPLORE_CITIES } from "@/lib/seo/internal-links";

export function widgetMetadata(lang: PageLang) {
  return localizedViewMetadata({
    view: "widget", lang, path: "/weather-widget", isTranslated: () => true,
    titleFor: (l) => clampTitle(widgetCopy(l as PageLang).title),
    descFor: (l) => widgetCopy(l as PageLang).description,
    ogEyebrow: "Weathervio", ogKind: "brand",
  });
}

// Reuse verified canonical paths instead of guessing slugs (New York is new-york-city).
const CITIES = HOME_EXPLORE_CITIES.filter(c => ["Berlin", "London", "Paris", "Madrid", "New York", "Vienna", "Tokyo", "Dubai"].includes(c.name));
const LANGS = ["en", ...SEO_LANGS.filter((l) => conditionLabel("rain", l) !== conditionLabel("rain", "en"))];

export function WeatherWidgetPage({ lang }: { lang: PageLang }) {
  const copy = widgetCopy(lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const path = `${prefix}/weather-widget`;
  const ld = jsonLdScript([
    trailLd([{ name: tstr(lang, "nav.overview"), url: prefix || "/" }, { name: copy.title, url: path }]),
    webPageLd({ path, name: copy.title, description: copy.description, inLanguage: BCP47[lang], dateModified: "2026-12-02T00:00:00.000Z" }),
    { "@context": "https://schema.org", "@type": "WebApplication", "@id": `${SITE_URL}${path}#app`,
      name: copy.title, description: copy.description, inLanguage: BCP47[lang], url: `${SITE_URL}${path}`,
      applicationCategory: "UtilitiesApplication", operatingSystem: "Any", isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" }, publisher: { "@id": `${SITE_URL}/#org` } },
  ]);
  return (
    <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold text-ink md:text-3xl">{copy.title}</h1>
        <p className="max-w-[75ch] text-ink-soft">{copy.description}</p>
      </header>
      <WeatherWidgetBuilder cities={CITIES.map(c => ({ place: c.path.replace(/^\/weather\//, ""), label: localizedCity(c.name, lang, c.countryCode) }))} langs={LANGS} uiLang={lang} labels={copy} />
      <Link href={prefix || "/"} className="text-sm text-brand hover:underline">{tstr(lang, "nav.overview")}</Link>
    </div>
  );
}
