import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { tstr } from "@/lib/i18n-server";
import { resolveCityLooseAny } from "@/lib/seo/resolve-city-server";
import { cityDataRobotsLang, citySecondaryIndexableLang } from "@/lib/seo/robots";
import { getForecastCached } from "@/lib/seo/air-cached";
import { hasForecastData } from "@/lib/seo/data-quality";
import { generateCityFaqs } from "@/lib/seo/faq-gen";
import { SITE_URL } from "@/lib/site";
import { BCP47, isRtlLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { fqStr, hasFaqCityLocale } from "@/lib/seo/faq-city-locales";
import { ogCityImage } from "@/lib/seo/og-url";
import { trailLd, placeLd, webPageLd, faqLd, jsonLdScript, viewPagePath } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { AdInArticle, AdMobileBanner } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { cityVerticalContext } from "@/lib/seo/city-vertical-context";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";

export async function faqCityMetadata(slug: string[], lang: PageLang): Promise<Metadata> {
  const r = await resolveCityLooseAny(slug);
  if (!r) return { title: "Weather FAQ — location not found" };
  const s = (k: string, v?: Record<string, string | number>) => fqStr(lang, k, v);
  const cityLoc = localizedCity(r.city.name, lang);
  const country = localizedCountry(r.city.countryCode, lang, countryName(r.city.countryCode));
  const enPath = cityPath(r.city).replace("/weather/", "/faq/");
  const translated = lang !== "en" && hasFaqCityLocale(lang);
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const images = ogCityImage(r.city.name, countryName(r.city.countryCode), (translated ? lang : "en"), s("h1", { city: cityLoc }), { eyebrow: "FAQ", kind: "faq", cc: r.city.countryCode });
  const fc = await getForecastCached(r.city.lat, r.city.lon, r.city.timezone);
  const robots = cityDataRobotsLang(r.city, hasForecastData(fc), lang);
  const title = s("metaTitle", { city: cityLoc });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's snippet
  // stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("faq", lang, r.city, s("metaDesc", { city: cityLoc, country }));
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(localizedHreflang(enPath, SITE_URL, hasFaqCityLocale), r.city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export async function FaqCityView({ slug, lang }: { slug: string[]; lang: PageLang }) {
  const r = await resolveCityLooseAny(slug);
  if (!r) notFound();
  const { city } = r;
  const bcp = BCP47[lang];
  const rtl = isRtlLang(lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const s = (k: string, v?: Record<string, string | number>) => fqStr(lang, k, v);
  const cityLoc = localizedCity(city.name, lang);
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  // The /weather leaf of the RESOLVED place, built ONCE: the crumb, the breadcrumb link and the
  // six catch-all siblings in the link cluster below all rewrite this one string instead of calling
  // cityPath() again — it cost 13.1 us a call here, eleven times per render (a fresh
  // Intl.DisplayNames per country slug; node 25, measured 30.08.2026).
  const weatherHref = `${prefix}${cityPath(city)}`;
  const faqPath = weatherHref.replace("/weather/", "/faq/");
  // /climate is a BARE-SLUG view, so it does not follow the catch-all rewrite above: its URL is
  // the store's canonical slug, which for a curated exonym is not slugify(name). This chip was
  // `/climate/${citySlug(city)}`; measured live on 30.08.2026, /weather/germany/munich offered
  // /climate/munchen while the sitemap advertises /climate/munich. null ⇒ the chip is dropped.
  const climateHref = viewPagePath("climate", city, prefix);

  const fc = await getForecastCached(city.lat, city.lon, city.timezone);

  if (!fc || !hasForecastData(fc)) {
    const fbLd = jsonLdScript([
      trailLd([{ name: s("home"), url: prefix || "/" }, { name: cityLoc, url: weatherHref }, { name: s("crumb"), url: faqPath }]),
      placeLd(city, prefix),
      webPageLd({ path: faqPath, name: s("fallbackH1", { city: cityLoc }), description: s("metaDesc", { city: cityLoc, country }), dateModified: new Date().toISOString(), inLanguage: bcp }),
    ]);
    return (
      <div dir={rtl ? "rtl" : "ltr"} className="pb-6">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fbLd }} />
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{s("fallbackH1", { city: cityLoc })}</h1>
        <p className="mt-3 text-sm text-ink-dim">{s("fallbackBody")}</p>
      </div>
    );
  }

  const faqs = generateCityFaqs(cityLoc, country, fc, lang);
  // Null when a language has no native copy yet — the block then stays hidden rather than
  // showing English inside a localized page (city-vertical-context.ts).
  const faqContext = cityVerticalContext("faq", lang, city);
  const ld = jsonLdScript([
    trailLd([{ name: s("home"), url: prefix || "/" }, { name: cityLoc, url: weatherHref }, { name: s("crumb"), url: faqPath }]),
    placeLd(city, prefix),
    webPageLd({ path: faqPath, name: s("h1", { city: cityLoc }), description: s("metaDesc", { city: cityLoc, country }), dateModified: new Date().toISOString(), inLanguage: bcp }),
    faqLd(faqs),
  ]);

  return (
    <AdsAllowedProvider value={citySecondaryIndexableLang(city, lang)}>
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href={prefix || "/"} className="inline-flex min-h-6 items-center transition hover:text-ink">{s("home")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={weatherHref} className="inline-flex min-h-6 items-center transition hover:text-ink">{cityLoc}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{s("crumb")}</span>
      </nav>

      <header className="animate-rise">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{s("h1", { city: cityLoc })}</h1>
        <p className="mt-2 text-sm text-ink-soft">{s("intro", { city: cityLoc, country })}</p>
        {/* Evergreen, per-place sun geometry. The answers below are LIVE values that change
            hourly, so without this the page has no stable per-place sentence at all — measured
            22.08.2026: fair similarity 0.760, and all 74 unshared words were current readings.
            Same generator the other 20 verticals use (city-vertical-context.ts). */}
        {faqContext ? <p className="mt-2 text-sm text-ink-dim">{faqContext}</p> : null}
      </header>

      <FaqList faqs={faqs} lang={lang} />
      <AdMobileBanner />

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{s("moreTitle", { city: cityLoc })}</h2>
        {/* Rich internal-linking cluster — every target is a per-city route with a localized
            /<lang> twin and reciprocal hreflang (long-range, weather-history, climate, air-quality,
            uv-index, rain-nowcast, outdoor-weather), so each chip carries the {prefix} on ALL
            languages without leaking a cross-language link. Labels reuse the already-translated
            nav.* strings via tstr, so no new i18n keys are needed. */}
        <div className="mt-3 flex flex-wrap gap-2">
          {[
            // The primary forecast page is indexable down to pop 2k, so it is always linked. The
            // seven secondary verticals below share the 50k gate: link them only where the target
            // is indexable, otherwise a sub-threshold faq page just fans Googlebot into 7 more
            // noindex pages per language (citySecondaryIndexable mirrors their cityDataRobots gate).
            { href: weatherHref, label: s("linkForecast") },
            ...(citySecondaryIndexableLang(city, lang)
              ? [
                  { href: weatherHref.replace("/weather/", "/long-range-forecast/"), label: tstr(lang, "nav.longrange") },
                  { href: weatherHref.replace("/weather/", "/weather-history/"), label: tstr(lang, "nav.history") },
                  ...(climateHref ? [{ href: climateHref, label: tstr(lang, "nav.climate") }] : []),
                  { href: weatherHref.replace("/weather/", "/air-quality/"), label: tstr(lang, "nav.airQuality") },
                  { href: weatherHref.replace("/weather/", "/uv-index/"), label: tstr(lang, "nav.uv") },
                  { href: weatherHref.replace("/weather/", "/rain-nowcast/"), label: tstr(lang, "nav.nowcast") },
                  { href: weatherHref.replace("/weather/", "/outdoor-weather/"), label: s("linkOutdoor") },
                ]
              : []),
          ].map((l) => (
            <Link key={l.href} href={l.href} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30">{l.label}</Link>
          ))}
        </div>
      </section>

      <AdInArticle />
      <FreshnessNote lang={lang} />
    </div>
    </AdsAllowedProvider>
  );
}
