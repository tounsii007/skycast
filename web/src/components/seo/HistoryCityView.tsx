import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countryName, cityPath, citySlug } from "@/lib/seo/place-format";
import { resolveCityLoose } from "@/lib/db/seo";
import { resolveCityServer } from "@/lib/seo/resolve-city-server";
import { cityDataRobots } from "@/lib/seo/robots";
import { getHistoryCached } from "@/lib/seo/air-cached";
import { getYearHistoryCached } from "@/lib/seo/history-year-server";
import { hasHistoryData } from "@/lib/seo/data-quality";
import { historyTrends } from "@/lib/history";
import { tempColor, fmtNum } from "@/lib/units";
import { ACCENTS } from "@/lib/colors";
import { SITE_URL } from "@/lib/site";
import { BCP47, isRtlLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { histStr, hasHistoryLocale } from "@/lib/seo/history-locales";
import { ogCityImage } from "@/lib/seo/og-url";
import { trailLd, placeLd, webPageLd, faqLd, datasetLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { NearbyInView } from "@/components/seo/NearbyInView";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AnimatedBars } from "@/components/seo/AnimatedBars";
import { FreshnessNote } from "@/components/seo/FreshnessNote";

const round = (n: number) => Math.round(n);
const dOf = (iso: string, bcp: string, opts: Intl.DateTimeFormatOptions) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(bcp, { ...opts, timeZone: "UTC" });
const monthShort = (ym: string, bcp: string) => {
  const [y, m] = ym.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString(bcp, { month: "short", timeZone: "UTC" });
};

const resolve = async (segs: string[]) => (await resolveCityLoose(segs))?.city ?? (await resolveCityServer(segs));

export async function historyCityMetadata(citySegs: string[], lang: PageLang): Promise<Metadata> {
  const city = await resolve(citySegs);
  if (!city) return { title: "Weather history — location not found" };
  const s = (k: string, v?: Record<string, string | number>) => histStr(lang, k, v);
  const cityLoc = localizedCity(city.name, lang);
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const enPath = cityPath(city).replace("/weather/", "/weather-history/");
  const translated = lang !== "en" && hasHistoryLocale(lang);
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const [h, year] = await Promise.all([getHistoryCached(city.lat, city.lon, 21), getYearHistoryCached(city.lat, city.lon)]);
  const robots = cityDataRobots(city, hasHistoryData(h) || !!year);
  const title = s("metaTitle", { city: cityLoc });
  const description = s("metaDesc", { city: cityLoc, country });
  const images = ogCityImage(city.name, countryName(city.countryCode), (translated ? lang : "en"), title);
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: localizedHreflang(enPath, SITE_URL, hasHistoryLocale) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export async function HistoryCityView({ citySegs, lang }: { citySegs: string[]; lang: PageLang }) {
  const city = await resolve(citySegs);
  if (!city) notFound();
  const bcp = BCP47[lang];
  const rtl = isRtlLang(lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const s = (k: string, v?: Record<string, string | number>) => histStr(lang, k, v);
  const num = (n: number) => fmtNum(n, bcp, { maximumFractionDigits: 0 });
  const cityLoc = localizedCity(city.name, lang);
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const histPrefixPath = `${prefix}${cityPath(city).replace("/weather/", "/weather-history/")}`;
  const enHistoryPath = cityPath(city).replace("/weather/", "/weather-history/");

  const [h, year] = await Promise.all([getHistoryCached(city.lat, city.lon, 21), getYearHistoryCached(city.lat, city.lon)]);
  const hasRecent = !!h && hasHistoryData(h);

  if (!hasRecent && !year) {
    const fbLd = jsonLdScript([
      trailLd([{ name: s("home"), url: prefix || "/" }, { name: cityLoc, url: `${prefix}${cityPath(city)}` }, { name: s("crumb"), url: histPrefixPath }]),
      placeLd(city, prefix),
      webPageLd({ path: histPrefixPath, name: `${city.name} Weather History`, dateModified: new Date().toISOString(), inLanguage: bcp }),
    ]);
    return (
      <div dir={rtl ? "rtl" : "ltr"} className="pb-6">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fbLd }} />
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{s("fallbackH1", { city: cityLoc })}</h1>
        <p className="mt-3 max-w-2xl text-sm text-ink-dim">{s("fallbackBody")}</p>
      </div>
    );
  }

  // ── Past 12 months ──
  const monthBars = year ? year.months.map((m) => ({ label: monthShort(m.ym, bcp), value: round(m.avgMax), color: tempColor(m.avgMax) })) : [];
  const yearRecords = year
    ? [
        year.warmest && { label: s("recHottest"), value: `${num(year.warmest.value)} °C`, date: dOf(year.warmest.date, bcp, { day: "numeric", month: "short", year: "numeric" }), iso: year.warmest.date, accent: ACCENTS.bad },
        year.coldest && { label: s("recColdest"), value: `${num(year.coldest.value)} °C`, date: dOf(year.coldest.date, bcp, { day: "numeric", month: "short", year: "numeric" }), iso: year.coldest.date, accent: "#56b4e9" },
        year.wettest && { label: s("recWettest"), value: `${num(year.wettest.value)} mm`, date: dOf(year.wettest.date, bcp, { day: "numeric", month: "short", year: "numeric" }), iso: year.wettest.date, accent: ACCENTS.mod },
      ].filter(Boolean) as Array<{ label: string; value: string; date: string; iso: string; accent: string }>
    : [];
  const yearSummary =
    year && year.warmest && year.coldest
      ? s("yearSummary", {
          city: cityLoc, country, avgMax: num(year.avgMax), avgMin: num(year.avgMin), precip: num(year.totalPrecip),
          hotV: num(year.warmest.value), hotD: dOf(year.warmest.date, bcp, { day: "numeric", month: "short", year: "numeric" }),
          coldV: num(year.coldest.value), coldD: dOf(year.coldest.date, bcp, { day: "numeric", month: "short", year: "numeric" }),
        })
      : "";

  // ── Recent 3 weeks ──
  const t = hasRecent ? historyTrends(h!) : null;
  const recentBars = hasRecent ? h!.days.map((d) => ({ label: dOf(d.date, bcp, { weekday: "narrow" }), value: round(d.tempMax), color: tempColor(d.tempMax) })) : [];
  const trendWord = t ? s(t.tempChange >= 0.5 ? "trendWarming" : t.tempChange <= -0.5 ? "trendCooling" : "trendSteady") : "";
  const recentSummary = t ? s("recentSummary", { n: num(h!.days.length), mean: num(t.meanTemp), precip: num(t.totalPrecip), trend: trendWord }) : "";
  const recentRecords = t
    ? [
        t.warmest && { label: s("recWarmest"), value: `${num(t.warmest.tempMax)} °C`, date: dOf(t.warmest.date, bcp, { day: "numeric", month: "short" }), accent: ACCENTS.bad },
        t.coldest && { label: s("recColdest"), value: `${num(t.coldest.tempMin)} °C`, date: dOf(t.coldest.date, bcp, { day: "numeric", month: "short" }), accent: "#56b4e9" },
        t.wettest && { label: s("recWettest"), value: `${num(t.wettest.precipitationSum)} mm`, date: dOf(t.wettest.date, bcp, { day: "numeric", month: "short" }), accent: ACCENTS.mod },
        t.windiest && { label: s("recWindiest"), value: `${num(t.windiest.windMax)} km/h`, date: dOf(t.windiest.date, bcp, { day: "numeric", month: "short" }), accent: ACCENTS.warn },
      ].filter(Boolean) as Array<{ label: string; value: string; date: string; accent: string }>
    : [];

  const headline = yearSummary || recentSummary;
  const faqs = [
    { q: s("faqYearQ", { city: cityLoc }), a: yearSummary || recentSummary },
    ...(hasRecent ? [{ q: s("faqRecentQ", { city: cityLoc }), a: recentSummary }] : []),
    ...(year && year.warmest && year.coldest
      ? [{ q: s("faqExtremesQ", { city: cityLoc }), a: s("faqExtremesA", { hotV: num(year.warmest.value), hotD: dOf(year.warmest.date, bcp, { day: "numeric", month: "short", year: "numeric" }), coldV: num(year.coldest.value), coldD: dOf(year.coldest.date, bcp, { day: "numeric", month: "short", year: "numeric" }), wetV: year.wettest ? num(year.wettest.value) : "0" }) }]
      : []),
    { q: s("faqClimateQ", { city: cityLoc }), a: s("faqClimateA", { city: cityLoc }) },
  ];

  const ld = jsonLdScript([
    trailLd([{ name: s("home"), url: prefix || "/" }, { name: cityLoc, url: `${prefix}${cityPath(city)}` }, { name: s("crumb"), url: histPrefixPath }]),
    placeLd(city, prefix),
    webPageLd({ path: histPrefixPath, name: `${city.name} Weather History`, dateModified: new Date().toISOString(), inLanguage: bcp }),
    datasetLd({
      name: `${city.name} weather history — monthly & daily highs, lows and rainfall`,
      description: headline,
      path: enHistoryPath,
      temporalCoverage: year ? "P1Y" : `P${h!.days.length}D`,
      spatialPlace: `${city.name}, ${countryName(city.countryCode)}`,
      variables: ["Daily maximum temperature (°C)", "Daily minimum temperature (°C)", "Daily precipitation (mm)", "Monthly mean temperature (°C)"],
      dateModified: new Date().toISOString(),
    }),
    faqLd(faqs),
  ]);

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href={prefix || "/"} className="transition hover:text-ink">{s("home")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={`${prefix}${cityPath(city)}`} className="transition hover:text-ink">{cityLoc}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{s("crumb")}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{s("h1", { city: cityLoc })}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{headline}</p>
      </header>

      {year && (
        <>
          <section className="rounded-3xl glass p-5" aria-label={s("monthlyHigh")}>
            <h2 className="text-sm font-semibold text-ink">{s("monthlyHigh")}</h2>
            <div className="mt-3"><AnimatedBars bars={monthBars} unit="°" height={72} /></div>
          </section>

          <section className="rounded-3xl glass p-5" aria-label={s("monthByMonth", { city: cityLoc })}>
            <h2 className="text-sm font-semibold text-ink">{s("monthByMonth", { city: cityLoc })}</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[420px] text-sm">
                <thead>
                  <tr className="text-left text-[11px] uppercase tracking-wide text-ink-dim">
                    <th className="pb-2 font-semibold">{s("thMonth")}</th>
                    <th className="pb-2 text-right font-semibold">{s("thHigh")}</th>
                    <th className="pb-2 text-right font-semibold">{s("thLow")}</th>
                    <th className="pb-2 text-right font-semibold">{s("thRain")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {year.months.map((m) => (
                    <tr key={m.ym}>
                      <td className="py-2 text-ink">{new Date(Date.UTC(Number(m.ym.split("-")[0]), Number(m.ym.split("-")[1]) - 1, 1)).toLocaleDateString(bcp, { month: "short", year: "numeric", timeZone: "UTC" })}</td>
                      <td className="tnum py-2 text-right font-medium" style={{ color: tempColor(m.avgMax) }}>{num(m.avgMax)} °C</td>
                      <td className="tnum py-2 text-right text-ink-soft">{num(m.avgMin)} °C</td>
                      <td className="tnum py-2 text-right text-ink-soft">{num(m.totalPrecip)} mm</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {yearRecords.length > 0 && (
            <section className="rounded-3xl glass p-5" aria-label={s("extremesTitle")}>
              <h2 className="text-sm font-semibold text-ink">{s("extremesTitle")}</h2>
              <p className="mt-1 text-xs text-ink-dim">{s("extremesHint")}</p>
              <dl className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {yearRecords.map((rec) => (
                  <Link key={rec.label} href={`${histPrefixPath}/${rec.iso}`} className="inset-surface group rounded-2xl px-3 py-3 transition hover:ring-1 hover:ring-brand/30">
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{rec.label}</dt>
                    <dd className="tnum mt-1 text-lg font-semibold" style={{ color: rec.accent }}>{rec.value}</dd>
                    <dd className="text-[10px] text-ink-dim group-hover:text-brand">{rec.date} &rarr;</dd>
                  </Link>
                ))}
              </dl>
            </section>
          )}
        </>
      )}

      <AdInArticle />

      {hasRecent && (
        <>
          <section className="rounded-3xl glass p-5" aria-label={s("last3wTitle")}>
            <h2 className="text-sm font-semibold text-ink">{s("last3wTitle")}</h2>
            {recentSummary && <p className="mt-1 max-w-3xl text-sm text-ink-soft">{recentSummary}</p>}
            <div className="mt-3"><AnimatedBars bars={recentBars} unit="°" height={72} /></div>
          </section>

          {recentRecords.length > 0 && (
            <section className="rounded-3xl glass p-5" aria-label={s("notableTitle")}>
              <h2 className="text-sm font-semibold text-ink">{s("notableTitle")}</h2>
              <dl className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {recentRecords.map((rec) => (
                  <div key={rec.label} className="inset-surface rounded-2xl px-3 py-3">
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{rec.label}</dt>
                    <dd className="tnum mt-1 text-lg font-semibold" style={{ color: rec.accent }}>{rec.value}</dd>
                    <dd className="text-[10px] text-ink-dim">{rec.date}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </>
      )}

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{s("moreTitle", { city: cityLoc })}</h2>
        <p className="mt-1 max-w-3xl text-sm text-ink-soft">{s("moreBody")}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={`${prefix}${cityPath(city)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{s("linkForecast")}</Link>
          <Link href={`${prefix}/climate/${citySlug(city)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs font-medium text-brand transition hover:text-ink">{s("linkClimate")}</Link>
        </div>
      </section>
      <NearbyInView city={city} lang={lang} hrefFor={(c) => `${prefix}${cityPath(c).replace("/weather/", "/weather-history/")}`} />
      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <FreshnessNote lang={lang} />
    </div>
  );
}
