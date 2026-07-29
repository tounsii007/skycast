import type { Metadata } from "next";
import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countryName, countrySlug, citySlug } from "@/lib/seo/place-format";
import { countryCodeForSlug, topCitiesOf } from "@/lib/db/seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { getBriefsSparse } from "@/lib/forecast-server";
import { cachedJson, RANK_BRIEFS_TTL } from "@/lib/server/kv-cache";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { ACCENTS, tint } from "@/lib/colors";
import { fmtNum } from "@/lib/units";
import { SITE_URL } from "@/lib/site";
import { BCP47, isRtlLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { hasWeatherRecordsLocale } from "@/lib/seo/weather-records-i18n";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { trailLd, itemListLd, countryLd, webPageLd, datasetLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { FaqList } from "@/components/seo/FaqList";
import { FreshnessNote } from "@/components/seo/FreshnessNote";

export const RECORDS_N = 50;
const round = (n: number) => Math.round(n);

type Scored = { name: string; slug: string; temp: number; wind: number; precip: number; code: number };

// Per-request-memoised ranking fetch (React cache) so generateMetadata and the page share ONE
// fetch; the underlying getBriefsSparse is additionally Redis-cached per country (rank:<cc>), so
// this never adds an upstream call.
export const getScored = cache(async (cc: string): Promise<Scored[]> => {
  const cities = await topCitiesOf(cc, RECORDS_N);
  try {
    const briefs = await cachedJson(`rank:${cc}:${RECORDS_N}`, RANK_BRIEFS_TTL, () =>
      getBriefsSparse(cities.map((c) => ({ lat: c.lat, lon: c.lon })), { metnoCap: cities.length }),
    );
    return cities
      .map((c, i) => {
        const b = briefs[i];
        return b ? { name: c.name, slug: citySlug(c), temp: b.temperature, wind: b.windSpeed, precip: b.precipProbMax, code: b.weatherCode } : null;
      })
      .filter((x): x is Scored => x !== null);
  } catch {
    return [];
  }
});

/** Metadata for /weather-records/<country> in `lang`. Indexable (≥5 ranked cities) pages emit a
 *  gated hreflang cluster; an untranslated language canonicalises onto the English URL. A thin
 *  (data-down) render is noindex,follow so a transient upstream blip never lands in the index. */
export async function weatherRecordsMetadata(slug: string, lang: PageLang): Promise<Metadata> {
  const cc = await countryCodeForSlug(slug);
  if (!cc) return { title: "Weather records — country not found" };
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, k, vars);
  const country = localizedCountry(cc, lang, countryName(cc));
  const title = p("records.metaTitle", { country });
  const description = p("records.metaDesc", { country });
  const enPath = `/weather-records/${countrySlug(cc)}`;
  const translated = lang !== "en" && hasWeatherRecordsLocale(lang);
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const images = ogCityImage(country, "", (translated ? lang : "en"), title);
  const scored = await getScored(cc);
  const rankable = scored.length >= 5;
  return {
    title,
    description,
    robots: rankable ? undefined : { index: false, follow: true },
    alternates: rankable ? { canonical, languages: localizedHreflang(enPath, SITE_URL, hasWeatherRecordsLocale) } : { canonical },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export async function WeatherRecordsView({ slug, lang }: { slug: string; lang: PageLang }) {
  const cc = await countryCodeForSlug(slug);
  if (!cc) notFound();
  const bcp = BCP47[lang];
  const prefix = lang === "en" ? "" : `/${lang}`;
  const rtl = isRtlLang(lang);
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, k, vars);
  const num = (n: number) => fmtNum(n, bcp, { maximumFractionDigits: 0 });
  const country = localizedCountry(cc, lang, countryName(cc));
  const cs = countrySlug(cc);
  const scored = await getScored(cc);

  const breadcrumb = (
    <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
      <Link href={prefix || "/"} className="transition hover:text-ink">{p("records.home")}</Link>
      <span className="mx-1.5 opacity-40">/</span>
      <Link href={`${prefix}/country/${cs}`} className="transition hover:text-ink">{country}</Link>
      <span className="mx-1.5 opacity-40">/</span>
      <span className="text-ink-soft">{p("records.crumb")}</span>
    </nav>
  );

  if (scored.length < 5) {
    // Keep the route useful and crawlable, but metadata noindexes this insufficient ranking.
    const fbLd = jsonLdScript([
      trailLd([{ name: p("records.home"), url: prefix || "/" }, { name: country, url: `${prefix}/country/${cs}` }, { name: p("records.crumb"), url: `${prefix}/weather-records/${cs}` }]),
      countryLd(cc),
      webPageLd({ path: `${prefix}/weather-records/${cs}`, name: `Weather Extremes in ${countryName(cc)}`, dateModified: new Date().toISOString(), inLanguage: bcp }),
    ]);
    return (
      <div dir={rtl ? "rtl" : "ltr"} className="space-y-4 pb-6">
        <SetPagePlace name={countryName(cc)} countryCode={cc} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fbLd }} />
        {breadcrumb}
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{p("records.h1Fallback", { country })}</h1>
        <p className="max-w-2xl text-sm text-ink-dim">{p("records.unavailable")}</p>
      </div>
    );
  }

  const hottest = scored.reduce((a, b) => (b.temp > a.temp ? b : a));
  const coldest = scored.reduce((a, b) => (b.temp < a.temp ? b : a));
  const windiest = scored.reduce((a, b) => (b.wind > a.wind ? b : a));
  const wettest = scored.reduce((a, b) => (b.precip > a.precip ? b : a));
  const ranked = [...scored].sort((a, b) => b.temp - a.temp);

  const extremes: Array<{ label: string; city: string; value: string; accent: string }> = [
    { label: p("records.ex.hottest"), city: localizedCity(hottest.name, lang), value: `${num(hottest.temp)} °C`, accent: ACCENTS.bad },
    { label: p("records.ex.coldest"), city: localizedCity(coldest.name, lang), value: `${num(coldest.temp)} °C`, accent: "#56b4e9" },
    { label: p("records.ex.windiest"), city: localizedCity(windiest.name, lang), value: `${num(windiest.wind)} km/h`, accent: ACCENTS.warn },
    { label: p("records.ex.wettest"), city: localizedCity(wettest.name, lang), value: `${num(wettest.precip)} %`, accent: ACCENTS.mod },
  ];

  const summary = p("records.summary", {
    country, hot: localizedCity(hottest.name, lang), hotT: num(hottest.temp),
    cold: localizedCity(coldest.name, lang), coldT: num(coldest.temp),
    spread: num(hottest.temp - coldest.temp), n: num(scored.length),
  });
  const faqs = [
    { q: p("records.faq.extremeQ", { country }), a: p("records.faq.extremeA", { summary, windy: localizedCity(windiest.name, lang), windT: num(windiest.wind), wet: localizedCity(wettest.name, lang), wetT: num(wettest.precip) }) },
    { q: p("records.faq.measuredQ"), a: p("records.faq.measuredA", { country }) },
    { q: p("records.faq.updateQ"), a: p("records.faq.updateA") },
    { q: p("records.faq.allTimeQ", { country }), a: p("records.faq.allTimeA", { country }) },
  ];
  const ld = jsonLdScript([
    trailLd([{ name: p("records.home"), url: prefix || "/" }, { name: country, url: `${prefix}/country/${cs}` }, { name: p("records.crumb"), url: `${prefix}/weather-records/${cs}` }]),
    itemListLd(`Weather extremes in ${countryName(cc)}`, ranked.map((r) => ({ name: r.name, url: `${prefix}/weather/${cs}/${r.slug}` })), "", "Descending"),
    countryLd(cc),
    webPageLd({ path: `${prefix}/weather-records/${cs}`, name: `Weather Extremes in ${countryName(cc)}`, dateModified: new Date().toISOString(), inLanguage: bcp }),
    datasetLd({
      name: `${countryName(cc)} weather extremes — hottest, coldest, windiest & wettest cities`,
      description: `Live weather extremes across ${countryName(cc)}: the hottest, coldest, windiest and wettest cities right now, ranked across ${scored.length} major cities.`,
      path: `/weather-records/${cs}`,
      spatialPlace: countryName(cc),
      variables: ["Air temperature (°C)", "Wind speed (km/h)", "Precipitation probability (%)"],
      dateModified: new Date().toISOString(),
    }),
    faqLd(faqs),
  ]);

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-5 pb-6">
      <SetPagePlace name={countryName(cc)} countryCode={cc} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      {breadcrumb}

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{p("records.h1", { country })}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
      </header>

      <section className="grid grid-cols-2 gap-2.5 sm:grid-cols-4" aria-label={p("records.crumb")}>
        {extremes.map((e, i) => (
          <div key={e.label} className="animate-rise rounded-3xl glass p-4 transition duration-200 hover:-translate-y-0.5 hover:ring-1 hover:ring-white/10" style={{ animationDelay: `${i * 0.06}s` }}>
            <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{e.label}</div>
            <div className="tnum mt-1 text-2xl font-bold" style={{ color: e.accent, textShadow: `0 0 16px ${tint(e.accent, 20)}` }}>{e.value}</div>
            <div className="truncate text-xs text-ink-soft">{e.city}</div>
          </div>
        ))}
      </section>

      <AdInArticle />

      <section className="rounded-3xl glass p-5" aria-label={p("records.byTemp")}>
        <h2 className="text-sm font-semibold text-ink">{p("records.byTemp")}</h2>
        <ol className="mt-3 divide-y divide-white/5">
          {ranked.slice(0, 20).map((r, i) => {
            const medal = i === 0 ? "#f5c451" : i === 1 ? "#cdd5e0" : i === 2 ? "#cd8e57" : null;
            return (
              <li key={r.name} className="animate-rise" style={{ animationDelay: `${Math.min(i * 0.025, 0.5)}s` }}>
                <Link href={`${prefix}/weather/${cs}/${r.slug}`} className="group -mx-2 flex items-center justify-between gap-3 rounded-lg px-2 py-2 text-sm transition hover:bg-white/[0.035]">
                  <span className={`w-5 shrink-0 text-center text-xs tnum ${medal ? "font-bold" : "text-ink-dim"}`} style={medal ? { color: medal } : undefined}>{num(i + 1)}</span>
                  <span className="flex-1 truncate text-ink group-hover:text-brand">{localizedCity(r.name, lang)}</span>
                  <span className="flex-1 truncate text-xs text-ink-dim">{conditionLabel(weatherInfo(r.code).kind, lang)}</span>
                  <span className="tnum w-12 text-right font-medium text-ink">{num(r.temp)} °C</span>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="rounded-3xl glass p-5" aria-label={p("records.allTime")}>
        <h2 className="text-sm font-semibold text-ink">{p("records.allTime")}</h2>
        <p className="mt-1 max-w-3xl text-sm text-ink-soft">{p("records.allTimeIntro")}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {ranked.slice(0, 12).map((r) => (
            <Link key={r.slug} href={`${prefix}/climate/${r.slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:text-ink hover:ring-1 hover:ring-brand/30">{localizedCity(r.name, lang)}</Link>
          ))}
        </div>
      </section>

      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <FreshnessNote lang={lang} />
    </div>
  );
}
