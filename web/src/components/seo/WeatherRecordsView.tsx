import { ViewTitle } from "@/components/shell/ViewTitle";
import { Notice } from "@/components/ui/Notice";
import { ExploreMore, ExploreGroup } from "@/components/seo/ExploreMore";
import type { Metadata } from "next";
import { cache } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countryName, countrySlug } from "@/lib/seo/place-format";
import { viewPath } from "@/lib/seo/view-path";
import { countryCodeForSlug, topCitiesOf } from "@/lib/db/seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { getBriefsSparse } from "@/lib/forecast-server";
import { cachedJson, RANK_BRIEFS_TTL } from "@/lib/server/kv-cache";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { ACCENTS, tint } from "@/lib/colors";
import { fmtNum, speedUnit } from "@/lib/units";
import { SITE_URL } from "@/lib/site";
import { BCP47, isRtlLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { hasWeatherRecordsLocale } from "@/lib/seo/weather-records-i18n";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { trailLd, itemListLd, countryLd, webPageLd, datasetLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { dsVars } from "@/lib/seo/dataset-variables";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { FaqList } from "@/components/seo/FaqList";
import { RecordsRanking } from "@/components/seo/RecordsRanking";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { Flag } from "@/components/ui/Flag";
import { countryLabel } from "@/lib/seo/ld-place-labels";

export const RECORDS_N = 50;
const round = (n: number) => Math.round(n);

/**
 * A ranked city plus THE two URLs this page names for it, resolved ONCE per country.
 *
 * `path`/`climatePath` replace a bare `slug: citySlug(c)` — i.e. slugify(name) — which is a
 * DIFFERENT page for every curated-exonym city. Measured live on 30.08.2026, /weather-records/germany
 * shipped `https://weathervio.com/weather/germany/munchen` in its ItemList; that URL answers 200 and
 * canonicalises to /weather/germany/munich, so the one structured list Google reads off this page
 * named an alias of every DACH city in it. The chips underneath had the same slug in /climate/…
 *
 * `null` where the place has no publishable URL (see lib/seo/view-path): the row still counts for
 * the extremes and the summary — those are text — it just stops being a link.
 */
type Scored = { name: string; path: string | null; climatePath: string | null; temp: number; wind: number; precip: number; code: number };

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
        // Both paths come from the RESOLVED place record, and both are built here — inside the
        // React-cached, per-country fetch — so the render below reuses them instead of rebuilding
        // 50 × 2 paths (cityPath alone costs 13.1 us a call: a fresh Intl.DisplayNames per country
        // slug; node 25, measured 30.08.2026).
        return b ? { name: c.name, path: viewPath("weather", c), climatePath: viewPath("climate", c), temp: b.temperature, wind: b.windSpeed, precip: b.precipProbMax, code: b.weatherCode } : null;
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
  const images = ogCityImage(country, "", (translated ? lang : "en"), title, { kind: "records" });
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
    <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
      <Link href={prefix || "/"} className="crumb-link">{p("records.home")}</Link>
      <span className="mx-1.5">/</span>
      <Link href={`${prefix}/country/${cs}`} className="crumb-link">{country}</Link>
      <span className="mx-1.5">/</span>
      <span className="text-ink-soft">{p("records.crumb")}</span>
    </nav>
  );

  if (scored.length < 5) {
    // Keep the route useful and crawlable, but metadata noindexes this insufficient ranking.
    const fbLd = jsonLdScript([
      trailLd([{ name: p("records.home"), url: prefix || "/" }, { name: country, url: `${prefix}/country/${cs}` }, { name: p("records.crumb"), url: `${prefix}/weather-records/${cs}` }]),
      countryLd(cc, "", countryLabel(cc, lang)),
      webPageLd({ path: `${prefix}/weather-records/${cs}`, name: p("records.h1Fallback", { country }), description: p("records.metaDesc", { country }), dateModified: new Date().toISOString(), inLanguage: bcp }),
    ]);
    return (
      <div dir={rtl ? "rtl" : "ltr"} className="space-y-4 pb-6">
        <SetPagePlace name={countryName(cc)} countryCode={cc} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fbLd }} />
        {breadcrumb}
        <h1 className="text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">{p("records.h1Fallback", { country })}</h1>
        {/* Der Kommentar oben sagt "keep the route useful" — die Seite hielt das nicht: eine
            Ueberschrift, ein Satz, kein Ausgang. Wer hier landet, kann nichts tun ausser die
            Seite neu zu laden, was der Satz auch noch verlangt. Jetzt der Hinweiskasten der
            App (statt eines blanken Absatzes) und darunter die Wege, die es wirklich gibt:
            das Land und, sofern ueberhaupt Werte kamen, die Staedte mit Daten. */}
        <Notice tone="info">{p("records.unavailable")}</Notice>
        <ExploreMore heading={ps(lang, "common.exploreMore")}>
          <ExploreGroup label={country}>
            <Link href={`${prefix}/country/${cs}`} className="chip">{ps(lang, "common.weatherForecast")}</Link>
            {scored.filter((c) => c.path).slice(0, 4).map((c) => (
              <Link key={c.name} href={`${prefix}${c.path}`} className="chip">{localizedCity(c.name, lang, cc)}</Link>
            ))}
          </ExploreGroup>
        </ExploreMore>
      </div>
    );
  }

  const hottest = scored.reduce((a, b) => (b.temp > a.temp ? b : a));
  const coldest = scored.reduce((a, b) => (b.temp < a.temp ? b : a));
  const windiest = scored.reduce((a, b) => (b.wind > a.wind ? b : a));
  const wettest = scored.reduce((a, b) => (b.precip > a.precip ? b : a));
  const ranked = [...scored].sort((a, b) => b.temp - a.temp);

  const extremes: Array<{ label: string; city: string; value: string; accent: string }> = [
    { label: p("records.ex.hottest"), city: localizedCity(hottest.name, lang, cc), value: `${num(hottest.temp)} °C`, accent: ACCENTS.bad },
    { label: p("records.ex.coldest"), city: localizedCity(coldest.name, lang, cc), value: `${num(coldest.temp)} °C`, accent: "var(--color-cold)" },
    { label: p("records.ex.windiest"), city: localizedCity(windiest.name, lang, cc), value: `${num(windiest.wind)} ${speedUnit("metric", lang)}`, accent: ACCENTS.warn },
    { label: p("records.ex.wettest"), city: localizedCity(wettest.name, lang, cc), value: `${num(wettest.precip)} %`, accent: ACCENTS.mod },
  ];

  const summary = p("records.summary", {
    country, hot: localizedCity(hottest.name, lang, cc), hotT: num(hottest.temp),
    cold: localizedCity(coldest.name, lang, cc), coldT: num(coldest.temp),
    spread: num(hottest.temp - coldest.temp), n: num(scored.length),
  });
  const faqs = [
    { q: p("records.faq.extremeQ", { country }), a: p("records.faq.extremeA", { summary, windy: localizedCity(windiest.name, lang, cc), windT: num(windiest.wind), wet: localizedCity(wettest.name, lang, cc), wetT: num(wettest.precip) }) },
    { q: p("records.faq.measuredQ", { country }), a: p("records.faq.measuredA", { country }) },
    { q: p("records.faq.updateQ"), a: p("records.faq.updateA") },
    { q: p("records.faq.allTimeQ", { country }), a: p("records.faq.allTimeA", { country }) },
  ];
  const ld = jsonLdScript([
    trailLd([{ name: p("records.home"), url: prefix || "/" }, { name: country, url: `${prefix}/country/${cs}` }, { name: p("records.crumb"), url: `${prefix}/weather-records/${cs}` }]),
    // A place with no publishable URL leaves the ItemList rather than contributing a url-less (or,
    // worse, hub-pointing) entry — the ranking above still counts it.
    itemListLd(p("records.h1", { country }), ranked.flatMap((r) => (r.path ? [{ name: r.name, url: `${prefix}${r.path}` }] : [])), "", "Descending"),
    countryLd(cc, "", countryLabel(cc, lang)),
    webPageLd({ path: `${prefix}/weather-records/${cs}`, name: p("records.h1", { country }), description: p("records.metaDesc", { country }), dateModified: new Date().toISOString(), inLanguage: bcp }),
    datasetLd({
      name: p("records.metaTitle", { country }),
      description: p("records.metaDesc", { country }),
      path: `/weather-records/${cs}`,
      spatialPlace: country,
      variables: dsVars(lang, ["Air temperature (°C)", "Wind speed (km/h)", "Precipitation probability (%)"]),
      dateModified: new Date().toISOString(),
      inLanguage: bcp,
    }),
    faqLd(faqs),
  ]);

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-4 pb-6">
      <SetPagePlace name={countryName(cc)} countryCode={cc} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      {breadcrumb}

      <ViewTitle view="records" title={p("records.h1", { country })} summary={summary} />

      <section className="grid grid-cols-2 gap-2.5 sm:grid-cols-4" aria-label={p("records.crumb")}>
        {extremes.map((e, i) => (
          <div key={e.label} className="animate-rise rounded-3xl glass p-5" style={{ animationDelay: `${i * 0.06}s` }}>
            <div className="text-[11px] font-medium text-ink-dim">{e.label}</div>
            <div className="tnum mt-1 text-2xl font-bold" style={{ color: e.accent, textShadow: `0 0 16px ${tint(e.accent, 20)}` }}>{e.value}</div>
            <div className="truncate text-xs text-ink-soft">{e.city}</div>
          </div>
        ))}
      </section>

      <AdInArticle />

      <section className="rounded-3xl glass p-5" aria-labelledby="weather-records-view-by-temp">
        <h2 id="weather-records-view-by-temp" className="mb-3 text-sm font-semibold text-ink">{p("records.byTemp")}</h2>
        {/* Every row of this ranking IS a link (RecordsRanking keys on href), so a place without a
            publishable URL is filtered out BEFORE the slice — the list keeps its 20 entries. */}
        <RecordsRanking
          ariaLabel={p("records.byTemp")}
          min={coldest.temp}
          max={hottest.temp}
          rows={ranked.filter((r) => r.path).slice(0, 20).map((r, i) => ({
            city: localizedCity(r.name, lang, cc),
            cc,
            cond: conditionLabel(weatherInfo(r.code).kind, lang),
            temp: r.temp,
            tempLabel: `${num(r.temp)}°`,
            href: `${prefix}${r.path}`,
            rankLabel: num(i + 1),
          }))}
        />
      </section>

      <section className="rounded-3xl glass p-5" aria-labelledby="weather-records-view-all-time">
        <h2 id="weather-records-view-all-time" className="text-sm font-semibold text-ink">{p("records.allTime")}</h2>
        <p className="mt-1 text-sm text-ink-soft">{p("records.allTimeIntro")}</p>
        <div className="mt-3 flex flex-wrap gap-2 suggest-row">
          {ranked.filter((r) => r.climatePath).slice(0, 12).map((r) => (
            <Link key={r.climatePath} href={`${prefix}${r.climatePath}`} className="chip-icon"><Flag code={cc} className="-ms-0.5" />{localizedCity(r.name, lang, cc)}</Link>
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
