import type { Metadata } from "next";
import { retireMetadata } from "@/lib/seo/retired-views";
import Link from "next/link";
import type { City } from "@/lib/world-cities";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { getDayHistoryCached } from "@/lib/seo/history-day-server";
import { classifyHistoryDate } from "@/lib/history-day";
import { cityDataRobotsLang, citySecondaryIndexableLang } from "@/lib/seo/robots";
import { fmtNum, speedUnit } from "@/lib/units";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import type { WeatherKind } from "@/lib/types";
import { SITE_URL } from "@/lib/site";
import { BCP47, isRtlLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { histStr, hasHistoryLocale } from "@/lib/seo/history-locales";
import { ogCityImage } from "@/lib/seo/og-url";
import { trailLd, placeLd, webPageLd, faqLd, datasetLd, jsonLdScript, viewPagePath } from "@/lib/seo/jsonld";
import { dsVars } from "@/lib/seo/dataset-variables";
import { FaqList } from "@/components/seo/FaqList";
import { HistoryDayViz } from "@/components/seo/HistoryDayViz";
import { AdBanner, AdInArticle } from "@/components/ads";
import { AdsAllowedProvider } from "@/lib/ads/AdsAllowedContext";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { placeLabels } from "@/lib/seo/ld-place-labels";

// Emoji per weather kind — a small, script-independent condition glyph for the day chip.
const KIND_EMOJI: Partial<Record<WeatherKind, string>> = {
  clear: "☀️", partly: "⛅", cloudy: "☁️", fog: "🌫️", drizzle: "🌦️",
  rain: "🌧️", snow: "❄️", thunder: "⛈️",
};

const round = (n: number) => Math.round(n);
const pretty = (iso: string, bcp: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(bcp, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const shortD = (iso: string, bcp: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString(bcp, { day: "numeric", month: "short", timeZone: "UTC" });
const datePath = (city: City, date: string) => `${cityPath(city).replace("/weather/", "/weather-history/")}/${date}`;

/** Metadata for /weather-history/<city>/<date> in `lang`. Indexable ONLY inside the recent window
 *  (and with data + population gate); older-but-valid dates and the ERA5-latency window are
 *  noindex,follow — the thin-content guard against an unbounded city×date index. */
export async function historyDateMetadata(city: City, date: string, lang: PageLang): Promise<Metadata> {
  const s = (k: string, v?: Record<string, string | number>) => histStr(lang, k, v);
  const bcp = BCP47[lang];
  const cityLoc = localizedCity(city.name, lang, city.countryCode);
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cls = classifyHistoryDate(date);
  const title = s("dateMetaTitle", { city: cityLoc, date: pretty(date, bcp) });
  const description = s("dateMetaDesc", { city: cityLoc, country, date: pretty(date, bcp) });
  const enPath = datePath(city, date);
  const translated = lang !== "en" && hasHistoryLocale(lang);
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const day = cls.kind === "ok" ? await getDayHistoryCached(city.lat, city.lon, date) : null;
  const indexable = cls.kind === "ok" && cls.indexable && !!day && !cityDataRobotsLang(city, true, lang);
  const images = ogCityImage(city.name, country, (translated ? lang : "en"), title, { kind: "history", cc: city.countryCode });
  // RUHESTAND (19.09.2026): die Familie ist aus dem Index und aus der Sitemap. Die Seite bleibt
  // vollstaendig, wer sie oeffnet bekommt alles — sie wird nur nicht mehr beworben.
  // Begruendung und Zahlen: lib/seo/retired-views.ts.
  return retireMetadata({
    title,
    description,
    robots: indexable ? undefined : { index: false, follow: true },
    alternates: indexable ? { canonical, languages: cityHreflang(localizedHreflang(enPath, SITE_URL, hasHistoryLocale), city) } : { canonical },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "article", images },
    twitter: { card: "summary_large_image", title, description, images },
  });
}

export async function HistoryDateView({ city, date, lang }: { city: City; date: string; lang: PageLang }) {
  const bcp = BCP47[lang];
  const rtl = isRtlLang(lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const s = (k: string, v?: Record<string, string | number>) => histStr(lang, k, v);
  const num = (n: number) => fmtNum(n, bcp, { maximumFractionDigits: 0 });
  const cityLoc = localizedCity(city.name, lang, city.countryCode);
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  // The /weather leaf of the RESOLVED place, built ONCE: the crumb, the breadcrumb link and the
  // forecast chip below reuse it instead of calling cityPath() again — it cost 13.1 us a call here,
  // five times per render (a fresh Intl.DisplayNames per country slug; node 25, 30.08.2026).
  const weatherHref = `${prefix}${cityPath(city)}`;
  const histPath = weatherHref.replace("/weather/", "/weather-history/");
  const dPath = `${prefix}${datePath(city, date)}`;
  // /climate is a BARE-SLUG view, so it does not follow the catch-all rewrite above: its URL is the
  // store's canonical slug, which for a curated exonym is not slugify(name). This chip was
  // `/climate/${citySlug(city)}`; measured live on 30.08.2026, /weather/germany/munich offered
  // /climate/munchen while the sitemap advertises /climate/munich. null ⇒ the chip is dropped.
  const climateHref = viewPagePath("climate", city, prefix);
  const cls = classifyHistoryDate(date);
  const day = cls.kind === "ok" ? await getDayHistoryCached(city.lat, city.lon, date) : null;

  const crumb = (
    <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
      <Link href={prefix || "/"} className="inline-flex min-h-6 items-center transition hover:text-ink">{s("home")}</Link>
      <span className="mx-1.5">/</span>
      <Link href={weatherHref} className="inline-flex min-h-6 items-center transition hover:text-ink">{cityLoc}</Link>
      <span className="mx-1.5">/</span>
      <Link href={histPath} className="inline-flex min-h-6 items-center transition hover:text-ink">{s("crumb")}</Link>
      <span className="mx-1.5">/</span>
      <span className="text-ink-soft">{shortD(date, bcp)}</span>
    </nav>
  );

  if (!day) {
    const note = cls.kind === "tooRecent" ? s("dateNoteTooRecent", { city: cityLoc }) : s("dateNoteMissing", { city: cityLoc, date: pretty(date, bcp) });
    return (
      <div dir={rtl ? "rtl" : "ltr"} className="space-y-4 pb-6">
        {crumb}
        <h1 className="text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">{s("dateMetaTitle", { city: cityLoc, date: pretty(date, bcp) })}</h1>
        <p className="text-sm text-ink-dim">{note}</p>
        <Link href={histPath} className="inset-surface inline-block rounded-full px-3 py-1.5 text-xs font-medium text-brand transition hover:text-ink">{s("dateBackLink", { city: cityLoc })}</Link>
      </div>
    );
  }

  const cond = day.code != null ? s("dateLeadCond", { condition: conditionLabel(weatherInfo(day.code).kind, lang).toLowerCase() }) : "";
  const wind = Number.isFinite(day.wind) ? s("dateLeadWind", { w: num(day.wind) }) : "";
  const lead = s("dateLead", { date: pretty(date, bcp), city: cityLoc, country, max: num(day.max), min: num(day.min), cond, precip: num(day.precip), wind });

  // The first answer used to be the page lead verbatim. It now has its own wording, and the
  // second question asks about rain rather than repeating the high and low a third time.
  const faqs = [
    { q: s("dateFaqQ1", { city: cityLoc, date: pretty(date, bcp) }), a: s("dateFaqA1", { city: cityLoc, date: pretty(date, bcp), max: num(day.max), min: num(day.min), swing: num(Math.abs(day.max - day.min)) }) },
    { q: s("dateFaqQ2", { city: cityLoc, date: pretty(date, bcp) }), a: s("dateFaqA2", { city: cityLoc, date: pretty(date, bcp), precip: num(day.precip), wind: Number.isFinite(day.wind) ? num(day.wind) : "—" }) },
    { q: s("dateFaqQ3", { city: cityLoc }), a: s("dateFaqA3", { city: cityLoc }) },
  ];

  const ld = jsonLdScript([
    trailLd([{ name: s("home"), url: prefix || "/" }, { name: cityLoc, url: weatherHref }, { name: s("crumb"), url: histPath }, { name: shortD(date, bcp), url: dPath }]),
    placeLd(city, prefix, placeLabels(city, lang)),
    webPageLd({ path: dPath, name: s("dateMetaTitle", { city: cityLoc, date: pretty(date, bcp) }), description: s("dateMetaDesc", { city: cityLoc, country, date: pretty(date, bcp) }), dateModified: new Date().toISOString(), inLanguage: bcp }),
    datasetLd({
      name: s("dateMetaTitle", { city: cityLoc, date: pretty(date, bcp) }),
      description: s("dateMetaDesc", { city: cityLoc, country, date: pretty(date, bcp) }),
      path: datePath(city, date),
      temporalCoverage: date,
      spatialPlace: `${cityLoc}, ${country}`,
      variables: dsVars(lang, ["Maximum temperature (°C)", "Minimum temperature (°C)", "Precipitation (mm)", "Maximum wind speed (km/h)"]),
      dateModified: new Date().toISOString(),
      inLanguage: bcp,
    }),
    faqLd(faqs),
  ]);

  return (
    <AdsAllowedProvider value={citySecondaryIndexableLang(city, lang)}>
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      {crumb}

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">{s("dateMetaTitle", { city: cityLoc, date: pretty(date, bcp) })}</h1>
        <p className="mt-2 text-sm text-ink-soft">{lead}</p>
      </header>

      <HistoryDayViz
        condIcon={day.code != null ? KIND_EMOJI[weatherInfo(day.code).kind] : undefined}
        condLabel={day.code != null ? conditionLabel(weatherInfo(day.code).kind, lang) : undefined}
        high={day.max}
        low={day.min}
        highLabel={`${num(day.max)} °C`}
        lowLabel={`${num(day.min)} °C`}
        rainLabel={`${num(day.precip)} mm`}
        windLabel={Number.isFinite(day.wind) ? `${num(day.wind)} ${speedUnit("metric", lang)}` : undefined}
        labels={{ high: s("dateHigh"), low: s("dateLow"), rain: s("dateRain"), wind: s("dateWind"), around: s("dateAround", { date: shortD(date, bcp) }) }}
        strip={day.strip.map((st) => ({ label: shortD(st.date, bcp), high: st.max, low: st.min, highLabel: `${num(st.max)}°`, focus: st.date === date }))}
      />

      <AdInArticle />

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{s("dateMoreTitle", { city: cityLoc })}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {/* history-overview + climate share the 50k gate — link only where indexable; the
              primary forecast (below) stays unconditional (indexable down to pop 2k). */}
          {citySecondaryIndexableLang(city, lang) && (
            <>
              <Link href={histPath} className="inset-surface rounded-full px-3 py-1.5 text-xs font-medium text-brand transition hover:text-ink">{s("dateLink12mo")}</Link>
              {climateHref && <Link href={climateHref} className="chip">{s("dateLinkClimate")}</Link>}
            </>
          )}
          <Link href={weatherHref} className="chip">{s("dateLinkForecast")}</Link>
        </div>
      </section>
      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
    </div>
    </AdsAllowedProvider>
  );
}
