import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { resolveCityLoose, topCitiesOf } from "@/lib/db/seo";
import { resolveCityServer } from "@/lib/seo/resolve-city-server";
import { cityDataRobotsLang, citySecondaryIndexable, citySecondaryIndexableLang } from "@/lib/seo/robots";
import { getForecastCached } from "@/lib/seo/air-cached";
import { getClimateCached } from "@/lib/seo/climate-cached";
import { buildLongRange } from "@/lib/long-range";
import { fmtNum, tempColor, tempInk } from "@/lib/units";
import { ACCENTS } from "@/lib/colors";
import { SITE_URL } from "@/lib/site";
import { BCP47, isRtlLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { lrStr, hasLongRangeLocale } from "@/lib/seo/longrange-locales";
import { ogCityImage } from "@/lib/seo/og-url";
import { trailLd, placeLd, webPageLd, faqLd, jsonLdScript, viewPagePath } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { Flag } from "@/components/ui/Flag";
import { WorldViewStrip } from "@/components/seo/WorldViewStrip";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { DayRangeChart } from "@/components/seo/DayRangeChart";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { cityVerticalContext } from "@/lib/seo/city-vertical-context";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";

const round = (n: number) => Math.round(n);
const dShort = (iso: string, bcp: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(bcp, { day: "numeric", month: "short", timeZone: "UTC" });
const dDow = (iso: string, bcp: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(bcp, { weekday: "short", timeZone: "UTC" });
const weekRange = (from: string, to: string, bcp: string) => {
  const f = new Date(`${from}T00:00:00Z`), t = new Date(`${to}T00:00:00Z`);
  const day = (d: Date) => d.getUTCDate();
  const mon = (d: Date) => d.toLocaleDateString(bcp, { month: "short", timeZone: "UTC" });
  return f.getUTCMonth() === t.getUTCMonth() ? `${day(f)}–${day(t)} ${mon(t)}` : `${day(f)} ${mon(f)} – ${day(t)} ${mon(t)}`;
};

const resolve = async (segs: string[]) => (await resolveCityLoose(segs))?.city ?? (await resolveCityServer(segs));
async function load(segs: string[]) {
  const city = await resolve(segs);
  if (!city) return null;
  const [forecast, climate] = await Promise.all([getForecastCached(city.lat, city.lon, city.timezone), getClimateCached(city.lat, city.lon, new Date().getUTCFullYear())]);
  return { city, lr: buildLongRange(forecast, climate) };
}

export async function longRangeMetadata(segs: string[], lang: PageLang): Promise<Metadata> {
  const r = await load(segs);
  if (!r) return { title: "Long-range forecast — location not found" };
  const { city, lr } = r;
  const s = (k: string, v?: Record<string, string | number>) => lrStr(lang, k, v);
  const cityLoc = localizedCity(city.name, lang);
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const enPath = cityPath(city).replace("/weather/", "/long-range-forecast/");
  const translated = lang !== "en" && hasLongRangeLocale(lang);
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const robots = cityDataRobotsLang(city, !!lr, lang);
  const title = s("metaTitle", { city: cityLoc });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's snippet
  // stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("longrange", lang, city, s("metaDesc", { city: cityLoc, country }));
  const images = ogCityImage(city.name, countryName(city.countryCode), (translated ? lang : "en"), title, { kind: "longrange", cc: city.countryCode });
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(localizedHreflang(enPath, SITE_URL, hasLongRangeLocale), city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export async function LongRangeCityView({ segs, lang }: { segs: string[]; lang: PageLang }) {
  const r = await load(segs);
  if (!r) notFound();
  const { city, lr } = r;
  const bcp = BCP47[lang];
  const rtl = isRtlLang(lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const s = (k: string, v?: Record<string, string | number>) => lrStr(lang, k, v);
  const num = (n: number) => fmtNum(n, bcp, { maximumFractionDigits: 0 });
  const cityLoc = localizedCity(city.name, lang);
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  // The /weather leaf of the RESOLVED place, built ONCE: this page's own path, both crumbs and the
  // two sibling chips below rewrite this one string instead of calling cityPath() again — it cost
  // 13.1 us a call here, seven times per render (a fresh Intl.DisplayNames per country slug;
  // node 25, measured 30.08.2026).
  const weatherHref = `${prefix}${cityPath(city)}`;
  const path = weatherHref.replace("/weather/", "/long-range-forecast/");
  // /climate is a BARE-SLUG view, so it does not follow the catch-all rewrite above: its URL is the
  // store's canonical slug, which for a curated exonym is not slugify(name). This chip was
  // `/climate/${citySlug(city)}`; measured live on 30.08.2026, /weather/germany/munich offered
  // /climate/munchen while the sitemap advertises /climate/munich. null ⇒ the chip is dropped.
  const climateHref = viewPagePath("climate", city, prefix);

  if (!lr) {
    const fbLd = jsonLdScript([
      trailLd([{ name: s("home"), url: prefix || "/" }, { name: cityLoc, url: weatherHref }, { name: s("crumb"), url: path }]),
      placeLd(city, prefix),
      webPageLd({ path, name: s("fallbackH1", { city: cityLoc }), description: s("metaDesc", { city: cityLoc, country }), dateModified: new Date().toISOString(), inLanguage: bcp }),
    ]);
    return (
      <div dir={rtl ? "rtl" : "ltr"} className="pb-6">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: fbLd }} />
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{s("fallbackH1", { city: cityLoc })}</h1>
        <p className="mt-3 text-sm text-ink-dim">{s("fallbackBody")}</p>
      </div>
    );
  }

  const rangeDays = lr.days.map((d) => ({
    label: dDow(d.date, bcp),
    sublabel: dShort(d.date, bcp),
    high: round(d.tempMax),
    low: round(d.tempMin),
    highLabel: `${num(d.tempMax)}°`,
    lowLabel: `${num(d.tempMin)}°`,
    precipLabel: `${num(d.precipProb)}%`,
  }));
  const outlookMean = lr.outlook.length ? round(lr.outlook.reduce((a, w) => a + w.normalMeanC, 0) / lr.outlook.length) : null;
  const summary =
    s("summaryBase", { city: cityLoc, country, forecastTo: dShort(lr.forecastTo, bcp) }) +
    " " +
    (lr.outlook.length && outlookMean != null
      ? s("summaryOutlook", { outlookTo: dShort(lr.outlookTo!, bcp), mean: num(outlookMean) })
      : s("summaryNoOutlook"));

  // Keep only sibling cities whose long-range page is indexable (50k gate); fetch a wider pool
  // first so small countries still fill the strip. Same predicate gates the same-city chips below.
  const secondaryIndexable = citySecondaryIndexableLang(city, lang);
  const others = (await topCitiesOf(city.countryCode, 24)).filter((c) => c.name.toLowerCase() !== city.name.toLowerCase()).filter(citySecondaryIndexable).slice(0, 12);

  const faqs = [
    // Own answer instead of the page summary verbatim.
    { q: s("faqQ1", { city: cityLoc }), a: s("faqA1", { city: cityLoc, forecastTo: dShort(lr.forecastTo, bcp) }) },
    { q: s("faqQ2", { city: cityLoc }), a: s("faqA2") },
    ...(lr.outlook.length && outlookMean != null ? [{ q: s("faqQ3", { city: cityLoc }), a: s("faqA3", { city: cityLoc, mean: num(outlookMean) }) }] : []),
  ];
  const ld = jsonLdScript([
    trailLd([{ name: s("home"), url: prefix || "/" }, { name: cityLoc, url: weatherHref }, { name: s("crumb"), url: path }]),
    placeLd(city, prefix),
    webPageLd({ path, name: s("h1", { city: cityLoc }), description: s("metaDesc", { city: cityLoc, country }), dateModified: new Date().toISOString(), inLanguage: bcp }),
    faqLd(faqs),
  ]);

  // Evergreen, per-place context (place-sun-geometry.ts) — see city-vertical-context.ts.
  const sunContext = cityVerticalContext("longrange", lang as never, city);
  return (
    <AdsAllowedProvider value={secondaryIndexable}>
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href={prefix || "/"} className="inline-flex min-h-6 items-center transition hover:text-ink">{s("home")}</Link>
        <span className="mx-1.5">/</span>
        <Link href={weatherHref} className="inline-flex min-h-6 items-center transition hover:text-ink">{cityLoc}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{s("crumb")}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{s("h1", { city: cityLoc })}</h1>
        <p className="mt-2 text-sm text-ink-soft">{summary}</p>
        {/* Evergreen, per-place paragraph: how much of a 35-day outlook is simply the season
            turning at this latitude. Derived from geometry — see city-vertical-context.ts. */}
        {sunContext && <p className="mt-2 text-sm leading-relaxed text-ink-soft">{sunContext}</p>}
      </header>

      <section className="rounded-3xl glass p-5" aria-label={s("dayByDay")}>
        <h2 className="text-sm font-semibold text-ink">{s("dayByDay")}</h2>
        <div className="mt-4"><DayRangeChart days={rangeDays} ariaLabel={s("dayByDay")} colLabels={{ day: s("thDay"), high: s("thHigh"), low: s("thLow"), precip: s("thRain") }} /></div>
      </section>

      <AdInArticle />

      {lr.outlook.length > 0 && (
        <section className="rounded-3xl glass p-5" aria-label={s("outlookTitle")}>
          <h2 className="text-sm font-semibold text-ink">{s("outlookTitle")}</h2>
          <p className="mt-1 text-sm text-ink-soft">{s("outlookNote", { city: cityLoc })}</p>
          <dl className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {lr.outlook.map((w) => (
              <div key={w.from} className="relative inset-surface overflow-hidden rounded-2xl px-3 py-3">
                <span className="absolute inset-x-0 top-0 h-1" style={{ background: tempColor(w.normalMeanC) }} aria-hidden="true" />
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{weekRange(w.from, w.to, bcp)}</dt>
                <dd className="tnum mt-1 text-lg font-semibold" style={{ color: tempInk(w.normalMeanC) }}>{num(w.normalMeanC)} °C</dd>
                <dd className="text-[10px] text-ink-dim">{s("outlookRain", { mm: num(w.normalPrecipMm) })}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{s("moreTitle", { city: cityLoc })}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={weatherHref} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{s("linkForecast")}</Link>
          {secondaryIndexable && (
            <>
              {climateHref && <Link href={climateHref} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{s("linkClimate")}</Link>}
              <Link href={weatherHref.replace("/weather/", "/weather-history/")} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{s("linkHistory")}</Link>
            </>
          )}
        </div>
      </section>

      {others.length > 0 && (
        <section className="rounded-3xl glass p-5">
          <h2 className="text-sm font-semibold text-ink">{s("crumb")} · {country}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {others.map((c) => (
              <Link key={c.name} href={`${prefix}${cityPath(c).replace("/weather/", "/long-range-forecast/")}`} className="inline-flex items-center gap-1.5 inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">
                <Flag code={city.countryCode} className="-ms-0.5" />
                {localizedCity(c.name, lang)}
              </Link>
            ))}
          </div>
        </section>
      )}

      <WorldViewStrip lang={lang} view="long-range-forecast" heading={ps(lang, "common.worldwide")} prefix={prefix} />

      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <FreshnessNote lang={lang} />
    </div>
    </AdsAllowedProvider>
  );
}
