import type { Metadata } from "next";
import { retireMetadata } from "@/lib/seo/retired-views";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { resolveCityLooseAny } from "@/lib/seo/resolve-city-server";
import { cityDataRobotsLang, citySecondaryIndexableLang } from "@/lib/seo/robots";
import { cityMoreForLinks } from "@/lib/seo/city-vertical-links";
import { getForecastCached } from "@/lib/seo/air-cached";
import { WeatherExample } from "@/components/weather/WeatherExample";
import { hasForecastData } from "@/lib/seo/data-quality";
import { generateCityFaqs } from "@/lib/seo/faq-gen";
import { SITE_URL } from "@/lib/site";
import { BCP47, isRtlLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { fqStr, hasFaqCityLocale } from "@/lib/seo/faq-city-locales";
import { ogCityImage } from "@/lib/seo/og-url";
import { trailLd, placeLd, webPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { AdInArticle, AdMobileBanner } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { cityVerticalContext } from "@/lib/seo/city-vertical-context";
import { elCityCopy } from "@/lib/seo/el-city-copy";
import { trCityCopy } from "@/lib/seo/tr-city-copy";
import { esCityCopy } from "@/lib/seo/es-city-copy";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";
import { placeLabels } from "@/lib/seo/ld-place-labels";
import { ps } from "@/lib/seo/i18n-seo-pages";

export async function faqCityMetadata(slug: string[], lang: PageLang): Promise<Metadata> {
  const r = await resolveCityLooseAny(slug);
  if (!r) return { title: "Weather FAQ — location not found" };
  const s = (k: string, v?: Record<string, string | number>) => fqStr(lang, k, v);
  const cityLoc = localizedCity(r.city.name, lang, r.city.countryCode);
  const country = localizedCountry(r.city.countryCode, lang, countryName(r.city.countryCode));
  const enPath = cityPath(r.city).replace("/weather/", "/faq/");
  const translated = lang !== "en" && hasFaqCityLocale(lang);
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const images = ogCityImage(r.city.name, country, (translated ? lang : "en"), s("h1", { city: cityLoc }), { eyebrow: "FAQ", kind: "faq", cc: r.city.countryCode });
  const fc = await getForecastCached(r.city.lat, r.city.lon, r.city.timezone);
  const robots = cityDataRobotsLang(r.city, hasForecastData(fc), lang);
  const title = s("metaTitle", { city: cityLoc });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's snippet
  // stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("faq", lang, r.city, s("metaDesc", { city: cityLoc, country }));
  // RUHESTAND (19.09.2026): die Familie ist aus dem Index und aus der Sitemap. Die Seite bleibt
  // vollstaendig, wer sie oeffnet bekommt alles — sie wird nur nicht mehr beworben.
  // Begruendung und Zahlen: lib/seo/retired-views.ts.
  return retireMetadata({
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(localizedHreflang(enPath, SITE_URL, hasFaqCityLocale), r.city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  });
}

export async function FaqCityView({ slug, lang }: { slug: string[]; lang: PageLang }) {
  const r = await resolveCityLooseAny(slug);
  if (!r) notFound();
  const { city } = r;
  const bcp = BCP47[lang];
  const rtl = isRtlLang(lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const s = (k: string, v?: Record<string, string | number>) => fqStr(lang, k, v);
  const cityLoc = localizedCity(city.name, lang, city.countryCode);
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  // The /weather leaf of the RESOLVED place, built ONCE: the crumb, the breadcrumb link and the
  // six catch-all siblings in the link cluster below all rewrite this one string instead of calling
  // cityPath() again — it cost 13.1 us a call here, eleven times per render (a fresh
  // Intl.DisplayNames per country slug; node 25, measured 30.08.2026).
  const weatherHref = `${prefix}${cityPath(city)}`;
  const faqPath = weatherHref.replace("/weather/", "/faq/");

  const fc = await getForecastCached(city.lat, city.lon, city.timezone);

  if (!fc || !hasForecastData(fc)) {
    const fbLd = jsonLdScript([
      trailLd([{ name: s("home"), url: prefix || "/" }, { name: cityLoc, url: weatherHref }, { name: s("crumb"), url: faqPath }]),
      placeLd(city, prefix, placeLabels(city, lang)),
      webPageLd({ path: faqPath, name: s("fallbackH1", { city: cityLoc }), description: s("metaDesc", { city: cityLoc, country }), dateModified: new Date().toISOString(), inLanguage: bcp }),
    ]);
    return (
      <div dir={rtl ? "rtl" : "ltr"} className="pb-6">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fbLd }} />
        <h1 className="text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">{s("fallbackH1", { city: cityLoc })}</h1>
        <p className="mt-3 text-sm text-ink-dim">{s("fallbackBody")}</p>
        <div className="mt-3">
          <WeatherExample place={{ latitude: city.lat, longitude: city.lon, timezone: city.timezone }} refreshRoute />
        </div>
      </div>
    );
  }

  const faqs = generateCityFaqs(cityLoc, country, fc, lang);
  // Null when a language has no native copy yet — the block then stays hidden rather than
  // showing English inside a localized page (city-vertical-context.ts).
  // Η ελληνική παράγραφος για ελληνικούς τόπους. Αυτή η όψη δεν είχε ΚΑΜΙΑ γλωσσική στρώση
  // ως τις 07.10.2026 — ούτε τη γερμανική, ούτε τη γαλλική, ούτε την πορτογαλική. undefined σε
  // κάθε άλλη γλώσσα και κάθε άλλη χώρα. Δες lib/seo/el-city-copy.
  const elContext = elCityCopy("faq", lang, city);
  // Ve Turk yerlerinin Turkce sayfasi. Bu gorunumler bugune kadar enlemden turetilmis
  // ORTAK bir paragrafi tasiyordu — iki sayisi degismis ayni cumle. undefined her baska
  // dil ve ulkede, ViewProse onu atar. Bkz. lib/seo/tr-city-copy.
  const trContext = trCityCopy("faq", lang, city);
  // Y el párrafo español para los municipios españoles, con la misma puerta: lengua `es` Y país
  // ES. Fuera de ahí devuelve undefined y este bloque queda como estaba. El `??` va ENTRE dos
  // llamadas completas y nunca dentro del tercer argumento de una de ellas: `city ?? xCityCopy(…)`
  // compila sin queja —el tipo se estrecha a `City`— y produce un párrafo que nadie ve.
  const esContext = esCityCopy("faq", lang, city) ?? elContext ?? trContext;
  const faqContext = cityVerticalContext("faq", lang, city);
  const ld = jsonLdScript([
    trailLd([{ name: s("home"), url: prefix || "/" }, { name: cityLoc, url: weatherHref }, { name: s("crumb"), url: faqPath }]),
    placeLd(city, prefix, placeLabels(city, lang)),
    webPageLd({ path: faqPath, name: s("h1", { city: cityLoc }), description: s("metaDesc", { city: cityLoc, country }), dateModified: new Date().toISOString(), inLanguage: bcp }),
    faqLd(faqs),
  ]);

  return (
    <AdsAllowedProvider value={citySecondaryIndexableLang(city, lang)}>
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="crumb-link">{s("home")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={weatherHref} className="crumb-link">{cityLoc}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{s("crumb")}</span>
      </nav>

      <header className="animate-rise">
        <h1 className="text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">{s("h1", { city: cityLoc })}</h1>
        <p className="mt-2 text-sm text-ink-soft">{s("intro", { city: cityLoc, country })}</p>
        {/* Evergreen, per-place sun geometry. The answers below are LIVE values that change
            hourly, so without this the page has no stable per-place sentence at all — measured
            22.08.2026: fair similarity 0.760, and all 74 unshared words were current readings.
            Same generator the other 20 verticals use (city-vertical-context.ts). */}
        {faqContext ? <p className="mt-2 text-sm text-ink-dim">{faqContext}</p> : null}
        {esContext ? <p className="mt-2 text-sm text-ink-dim">{esContext}</p> : null}
      </header>

      <FaqList faqs={faqs} lang={lang} />
      <AdMobileBanner />

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{s("moreTitle", { city: cityLoc })}</h2>
        {/* The shared cluster (see city-vertical-links). This page hand-picked eight of its
            entries; the builder emits all of them under the same per-target gates, so the FAQ can
            no longer drift from the city page it answers for. */}
        <div className="mt-3 flex flex-wrap gap-2 suggest-row">
          {cityMoreForLinks(city, lang, "faq").map((l) => (
            <Link key={l.view} href={l.href} className="chip">{l.label}</Link>
          ))}
        </div>
      </section>

      <AdInArticle />
      <FreshnessNote lang={lang} />
    </div>
    </AdsAllowedProvider>
  );
}
