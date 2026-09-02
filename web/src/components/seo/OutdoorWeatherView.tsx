import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { countryName, cityPath, countrySlug } from "@/lib/seo/place-format";
import { resolveCityLooseAny } from "@/lib/seo/resolve-city-server";
import { cityDataRobotsLang, citySecondaryIndexableLang } from "@/lib/seo/robots";
import { getForecastCached } from "@/lib/seo/air-cached";
import { hasForecastData } from "@/lib/seo/data-quality";
import { ACTIVITIES, activityScore, activityBand } from "@/lib/seo/activity-score";
import { ACCENTS } from "@/lib/colors";
import { SITE_URL } from "@/lib/site";
import { fmtNum, speedUnit } from "@/lib/units";
import { BCP47, isRtlLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { hasOutdoorLocale } from "@/lib/seo/outdoor-i18n";
import { localizedCountry, localizedCity } from "@/lib/place-i18n";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { tstr } from "@/lib/i18n-server";
import { trailLd, placeLd, webPageLd, faqLd, datasetLd, jsonLdScript } from "@/lib/seo/jsonld";
import { dsVars } from "@/lib/seo/dataset-variables";
import { FaqList } from "@/components/seo/FaqList";
import { NearbyInView } from "@/components/seo/NearbyInView";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { OutdoorBoard, type OutdoorItem } from "@/components/seo/OutdoorBoard";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { cityVerticalContext } from "@/lib/seo/city-vertical-context";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";

const scoreColor = (s: number) => (s >= 80 ? ACCENTS.good : s >= 60 ? ACCENTS.mod : s >= 40 ? ACCENTS.warn : ACCENTS.bad);
// Daily cloud proxy from the WMO code (the daily payload carries no cloud-cover).
const cloudFromCode = (c: number) => (c <= 1 ? 10 : c === 2 ? 45 : c === 3 ? 85 : c < 48 ? 92 : c < 60 ? 70 : 85);

/** Metadata for /outdoor-weather/<city> in `lang`. Indexable (populated + live forecast) pages emit
 *  a gated hreflang cluster; an untranslated language canonicalises onto the English URL. A thin
 *  (data-down / low-population) render is noindex,follow via cityDataRobots. */
export async function outdoorWeatherMetadata(slug: string[], lang: PageLang): Promise<Metadata> {
  const r = await resolveCityLooseAny(slug);
  if (!r) return { title: "Outdoor weather — location not found" };
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, k, vars);
  const country = localizedCountry(r.city.countryCode, lang, countryName(r.city.countryCode));
  const city = localizedCity(r.city.name, lang);
  const title = p("outdoor.metaTitle", { city });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's snippet
  // stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("outdoor", lang, r.city, p("outdoor.metaDesc", { city, country }));
  const enPath = cityPath(r.city).replace("/weather/", "/outdoor-weather/");
  const translated = lang !== "en" && hasOutdoorLocale(lang);
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const ogLang = (translated ? lang : "en") as PageLang;
  // The localized `title` as alt text, like every other view — the literal here was English on
  // all 33 localized pages. And NO explicit eyebrow: OG_KINDS.outdoor already carries a
  // localized kicker ("outdoor.crumb"), which an explicit one silently overrides.
  const images = ogCityImage(r.city.name, country, ogLang, title, { kind: "outdoor", cc: r.city.countryCode });
  // Also noindex when the live forecast is unavailable (transient failure → thin fallback), on top
  // of the population gate. Shared per-request fetch, reused by the page below.
  const fc = await getForecastCached(r.city.lat, r.city.lon, r.city.timezone);
  const robots = cityDataRobotsLang(r.city, hasForecastData(fc), lang);
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(localizedHreflang(enPath, SITE_URL, hasOutdoorLocale), r.city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[ogLang], type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export async function OutdoorWeatherView({ slug, lang }: { slug: string[]; lang: PageLang }) {
  const r = await resolveCityLooseAny(slug);
  if (!r) notFound();
  const { city } = r;
  const bcp = BCP47[lang];
  const prefix = lang === "en" ? "" : `/${lang}`;
  const rtl = isRtlLang(lang);
  const p = (k: string, vars?: Record<string, string | number>) => ps(lang, k, vars);
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cityName = localizedCity(city.name, lang);
  // Same-name places carry their region in the HEADING here too, exactly as the /weather page
  // does — "UV Index in Friedberg" is as ambiguous as "Weather in Friedberg" was.
  const cityLabel = cityLabelWithRegion(cityName, city, lang);
  // Evergreen per-place paragraph (city-vertical-context.ts) — the daylight window.
  const outdoorContext = cityVerticalContext("outdoor", lang, city);
  const basePath = cityPath(city);
  const outdoorPath = basePath.replace("/weather/", "/outdoor-weather/");
  const bandLabel = (b: string) => p(`outdoor.band.${b}`);

  // Shared per-request fetch (see air-cached) — generateMetadata already probed + gated on this.
  const fc = await getForecastCached(city.lat, city.lon, city.timezone);

  const crumb = (
    <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
      <Link href={prefix || "/"} className="inline-flex min-h-6 items-center transition hover:text-ink">{p("outdoor.home")}</Link>
      <span className="mx-1.5">/</span>
      <Link href={`${prefix}${basePath}`} className="inline-flex min-h-6 items-center transition hover:text-ink">{cityName}</Link>
      <span className="mx-1.5">/</span>
      <span className="text-ink-soft">{p("outdoor.crumb")}</span>
    </nav>
  );

  if (!fc || !hasForecastData(fc)) {
    const fbLd = jsonLdScript([
      trailLd([{ name: p("outdoor.home"), url: prefix || "/" }, { name: cityName, url: `${prefix}${basePath}` }, { name: p("outdoor.crumb"), url: `${prefix}${outdoorPath}` }]),
      placeLd(city),
      webPageLd({ path: `${prefix}${outdoorPath}`, name: p("outdoor.h1Fallback", { city: cityLabel, country }), description: p("outdoor.metaDesc", { city: cityName, country }), dateModified: new Date().toISOString(), inLanguage: bcp }),
    ]);
    return (
      <div dir={rtl ? "rtl" : "ltr"} className="pb-6">
        <SetPagePlace name={city.name} countryCode={city.countryCode} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fbLd }} />
        {crumb}
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{p("outdoor.h1Fallback", { city: cityLabel, country })}</h1>
        <p className="mt-3 text-sm text-ink-dim">{p("outdoor.unavailable")}</p>
      </div>
    );
  }

  const c = fc.current;
  const today = fc.daily[0];
  const week = fc.daily.slice(0, 7);
  const fmtDay = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(bcp, { weekday: "short", timeZone: "UTC" });

  const items: OutdoorItem[] = ACTIVITIES.map((a) => {
    const todayScore = activityScore(a, {
      temp: c.temperature,
      windSpeed: c.windSpeed,
      precipProb: today ? today.precipitationProbability : 0,
      cloudCover: c.cloudCover,
      weatherCode: c.weatherCode,
    });
    const days = week.map((d) => {
      const s = activityScore(a, { temp: d.tempMax, windSpeed: d.windSpeedMax, precipProb: d.precipitationProbability, cloudCover: cloudFromCode(d.weatherCode), weatherCode: d.weatherCode });
      return { label: fmtDay(d.date), score: s, color: scoreColor(s) };
    });
    const best = days.reduce((x, y) => (y.score > x.score ? y : x), days[0]);
    return {
      key: a,
      label: p(`outdoor.act.${a}`),
      today: todayScore,
      color: scoreColor(todayScore),
      bandLabel: bandLabel(activityBand(todayScore)),
      bestDayLabel: best ? best.label : "—",
      days,
    };
  });

  const top = [...items].sort((a, b) => b.today - a.today)[0];
  const summary = p("outdoor.summary", { city: cityName, country, top: top.label, topScore: top.today, band: top.bandLabel });

  const aqiHref = basePath.replace("/weather/", "/air-quality/");

  // FAQ — five questions, each answered in full sentences that name the driving values rather
  // than restating a score. The first answer used to be the page lead verbatim, which made the
  // block look fuller than it was without adding a single indexable sentence. Units are baked
  // into the interpolated value (not the template) so no translation has to place them.
  const n = (v: number, digits = 0) => fmtNum(v, bcp, { maximumFractionDigits: digits });
  const [hiking, running] = items;
  const cond = {
    temp: `${n(c.temperature)} °C`,
    precip: `${n(today ? today.precipitationProbability : 0)} %`,
    wind: `${n(c.windSpeed)} ${speedUnit("metric", lang)}`,
  };
  const faqs = [
    { q: p("outdoor.faq.bestQ", { city: cityName }), a: p("outdoor.faq.bestA", { city: cityName, top: top.label, topScore: n(top.today), band: top.bandLabel, ...cond }) },
    { q: p("outdoor.faq.hikingQ", { city: cityName }), a: p("outdoor.faq.hikingA", { city: cityName, score: n(hiking.today), band: hiking.bandLabel, bestDay: hiking.bestDayLabel, ...cond }) },
    { q: p("outdoor.faq.runningQ", { city: cityName }), a: p("outdoor.faq.runningA", { city: cityName, score: n(running.today), band: running.bandLabel, bestDay: running.bestDayLabel }) },
    { q: p("outdoor.faq.scoreQ", { city: cityName }), a: p("outdoor.faq.scoreA", { city: cityName }) },
    { q: p("outdoor.faq.weekQ", { city: cityName }), a: p("outdoor.faq.weekA", { city: cityName, top: top.label, bestDay: top.bestDayLabel }) },
  ];
  const ld = jsonLdScript([
    trailLd([{ name: p("outdoor.home"), url: prefix || "/" }, { name: cityName, url: `${prefix}${basePath}` }, { name: p("outdoor.crumb"), url: `${prefix}${outdoorPath}` }]),
    placeLd(city),
    webPageLd({ path: `${prefix}${outdoorPath}`, name: p("outdoor.h1", { city: cityLabel, country }), description: p("outdoor.metaDesc", { city: cityName, country }), dateModified: new Date().toISOString(), inLanguage: bcp }),
    // Dataset LD for the per-activity suitability scores this page renders — the structured-data
    // gap that held it below its sibling per-city views (climate/air-quality all ship Dataset).
    datasetLd({
      name: p("outdoor.metaTitle", { city: cityLabel }),
      description: p("outdoor.metaDesc", { city: cityName, country }),
      path: `${prefix}${outdoorPath}`,
      spatialPlace: `${cityName}, ${country}`,
      variables: dsVars(lang, ["Outdoor activity suitability score", "Temperature", "Wind speed", "Precipitation", "Cloud cover", "UV index"]),
      dateModified: new Date().toISOString(),
      inLanguage: bcp,
    }),
    faqLd(faqs),
  ]);

  return (
    <AdsAllowedProvider value={citySecondaryIndexableLang(city, lang)}>
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-5 pb-6">
      <SetPagePlace name={city.name} countryCode={city.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      {crumb}

      <header className="animate-rise">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{p("outdoor.h1", { city: cityLabel, country })}</h1>
        <p className="mt-2 text-sm text-ink-soft">{summary}</p>
        {/* Evergreen per-place paragraph — the daylight window, which bounds an outdoor plan
            before any forecast does and is the same every year. This was the thinnest page
            measured on the site (491 words) and carried no place-specific prose at all. */}
        {outdoorContext && <p className="mt-3 text-[13px] leading-relaxed text-ink-soft">{outdoorContext}</p>}
        {/* Best-activity status chip — traffic-light headline driven by the top-scoring activity. */}
        <div
          className="mt-3 inline-flex items-center gap-3 rounded-2xl px-3.5 py-2 ring-1"
          style={{ background: `color-mix(in oklab, ${top.color} 12%, transparent)`, ["--tw-ring-color" as string]: `color-mix(in oklab, ${top.color} 40%, transparent)` }}
        >
          <span className="tnum grid size-9 shrink-0 place-items-center rounded-xl text-sm font-bold" style={{ background: `color-mix(in oklab, ${top.color} 22%, transparent)`, color: top.color }}>{top.today}</span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-ink">{top.label}</span>
            <span className="block text-xs" style={{ color: top.color }}>{top.bandLabel}</span>
          </span>
        </div>
      </header>

      <OutdoorBoard items={items} bestDayLabel={p("outdoor.bestDay")} />

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{p("common.moreFor", { city: cityName })}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {/* Always-linkable targets first. Below the 50k gate EVERY secondary vertical of this
              city renders noindex, so the gated block underneath emits nothing and the section
              was left holding a single chip — measured on /de/outdoor-weather/italy/agliana, a
              17k town. These three do not depend on the city's own population: its main forecast
              and hourly page carry the PRIMARY gate (a far lower bar), and the country hub is
              indexable everywhere. That turns the dead end into four crawlable exits even on the
              smallest place. */}
          <Link href={`${prefix}${basePath}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30">{p("common.weatherForecast")}</Link>
          <Link href={`${prefix}${basePath}/hourly`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30">{tstr(lang, "page.hourlyTitle")}</Link>
          <Link href={`${prefix}/country/${countrySlug(city.countryCode)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30">{country}</Link>
          {/* air-quality sibling shares the 50k gate — link only where indexable. */}
          {citySecondaryIndexableLang(city, lang) && (
            <Link href={`${prefix}${aqiHref}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30">{p("common.airQuality")}</Link>
          )}
        </div>
      </section>

      <NearbyInView city={city} lang={lang} hrefFor={(c) => `${prefix}${cityPath(c).replace("/weather/", "/outdoor-weather/")}`} />

      <p className="text-[11px] text-ink-dim">{p("outdoor.methodology")}</p>
      <AdInArticle />
      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      {/* second mobile ad — content-heavy page shows 2 on small/medium */}
      <AdMobileBanner />
      <FreshnessNote lang={lang} />
    </div>
    </AdsAllowedProvider>
  );
}
