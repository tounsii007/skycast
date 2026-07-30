import type { Metadata } from "next";
import Link from "next/link";
import type { City } from "@/lib/world-cities";
import { countryName, cityPath, citySlug } from "@/lib/seo/place-format";
import { getDayHistoryCached } from "@/lib/seo/history-day-server";
import { classifyHistoryDate } from "@/lib/history-day";
import { cityDataRobots } from "@/lib/seo/robots";
import { tempColor, fmtNum } from "@/lib/units";
import { ACCENTS } from "@/lib/colors";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { SITE_URL } from "@/lib/site";
import { BCP47, isRtlLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { histStr, hasHistoryLocale } from "@/lib/seo/history-locales";
import { ogCityImage } from "@/lib/seo/og-url";
import { trailLd, placeLd, webPageLd, faqLd, datasetLd, jsonLdScript } from "@/lib/seo/jsonld";
import { FaqList } from "@/components/seo/FaqList";
import { AdBanner, AdInArticle } from "@/components/ads";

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
  const cityLoc = localizedCity(city.name, lang);
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const cls = classifyHistoryDate(date);
  const title = s("dateMetaTitle", { city: cityLoc, date: pretty(date, bcp) });
  const description = s("dateMetaDesc", { city: cityLoc, country, date: pretty(date, bcp) });
  const enPath = datePath(city, date);
  const translated = lang !== "en" && hasHistoryLocale(lang);
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const day = cls.kind === "ok" ? await getDayHistoryCached(city.lat, city.lon, date) : null;
  const indexable = cls.kind === "ok" && cls.indexable && !!day && !cityDataRobots(city, true);
  const images = ogCityImage(city.name, countryName(city.countryCode), (translated ? lang : "en"), title);
  return {
    title,
    description,
    robots: indexable ? undefined : { index: false, follow: true },
    alternates: indexable ? { canonical, languages: localizedHreflang(enPath, SITE_URL, hasHistoryLocale) } : { canonical },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "article", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export async function HistoryDateView({ city, date, lang }: { city: City; date: string; lang: PageLang }) {
  const bcp = BCP47[lang];
  const rtl = isRtlLang(lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const s = (k: string, v?: Record<string, string | number>) => histStr(lang, k, v);
  const num = (n: number) => fmtNum(n, bcp, { maximumFractionDigits: 0 });
  const cityLoc = localizedCity(city.name, lang);
  const country = localizedCountry(city.countryCode, lang, countryName(city.countryCode));
  const histPath = `${prefix}${cityPath(city).replace("/weather/", "/weather-history/")}`;
  const dPath = `${prefix}${datePath(city, date)}`;
  const cls = classifyHistoryDate(date);
  const day = cls.kind === "ok" ? await getDayHistoryCached(city.lat, city.lon, date) : null;

  const crumb = (
    <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
      <Link href={prefix || "/"} className="transition hover:text-ink">{s("home")}</Link>
      <span className="mx-1.5 opacity-40">/</span>
      <Link href={`${prefix}${cityPath(city)}`} className="transition hover:text-ink">{cityLoc}</Link>
      <span className="mx-1.5 opacity-40">/</span>
      <Link href={histPath} className="transition hover:text-ink">{s("crumb")}</Link>
      <span className="mx-1.5 opacity-40">/</span>
      <span className="text-ink-soft">{shortD(date, bcp)}</span>
    </nav>
  );

  if (!day) {
    const note = cls.kind === "tooRecent" ? s("dateNoteTooRecent", { city: cityLoc }) : s("dateNoteMissing", { city: cityLoc, date: pretty(date, bcp) });
    return (
      <div dir={rtl ? "rtl" : "ltr"} className="space-y-4 pb-6">
        {crumb}
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{s("dateMetaTitle", { city: cityLoc, date: pretty(date, bcp) })}</h1>
        <p className="max-w-2xl text-sm text-ink-dim">{note}</p>
        <Link href={histPath} className="inset-surface inline-block rounded-full px-3 py-1.5 text-xs font-medium text-brand transition hover:text-ink">{s("dateBackLink", { city: cityLoc })}</Link>
      </div>
    );
  }

  const cond = day.code != null ? s("dateLeadCond", { condition: conditionLabel(weatherInfo(day.code).kind, lang).toLowerCase() }) : "";
  const wind = Number.isFinite(day.wind) ? s("dateLeadWind", { w: num(day.wind) }) : "";
  const lead = s("dateLead", { date: pretty(date, bcp), city: cityLoc, country, max: num(day.max), min: num(day.min), cond, precip: num(day.precip), wind });

  const stats: Array<{ label: string; value: string; accent: string }> = [
    { label: s("dateHigh"), value: `${num(day.max)} °C`, accent: ACCENTS.bad },
    { label: s("dateLow"), value: `${num(day.min)} °C`, accent: "#56b4e9" },
    { label: s("dateRain"), value: `${num(day.precip)} mm`, accent: ACCENTS.mod },
    ...(Number.isFinite(day.wind) ? [{ label: s("dateWind"), value: `${num(day.wind)} km/h`, accent: ACCENTS.warn }] : []),
  ];

  const faqs = [
    { q: s("dateFaqQ1", { city: cityLoc, date: pretty(date, bcp) }), a: lead },
    { q: s("dateFaqQ2", { city: cityLoc }), a: s("dateFaqA2", { city: cityLoc, max: num(day.max), min: num(day.min), date: pretty(date, bcp) }) },
    { q: s("dateFaqQ3", { city: cityLoc }), a: s("dateFaqA3", { city: cityLoc }) },
  ];

  const ld = jsonLdScript([
    trailLd([{ name: s("home"), url: prefix || "/" }, { name: cityLoc, url: `${prefix}${cityPath(city)}` }, { name: s("crumb"), url: histPath }, { name: shortD(date, bcp), url: dPath }]),
    placeLd(city, prefix),
    webPageLd({ path: dPath, name: `Weather in ${city.name} on ${pretty(date, "en")}`, dateModified: new Date().toISOString(), inLanguage: bcp }),
    datasetLd({
      name: `${city.name} weather on ${pretty(date, "en")} — recorded high, low, rainfall & wind`,
      description: lead,
      path: datePath(city, date),
      temporalCoverage: date,
      spatialPlace: `${city.name}, ${countryName(city.countryCode)}`,
      variables: ["Maximum temperature (°C)", "Minimum temperature (°C)", "Precipitation (mm)", "Maximum wind speed (km/h)"],
      dateModified: new Date().toISOString(),
    }),
    faqLd(faqs),
  ]);

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-5 pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      {crumb}

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{s("dateMetaTitle", { city: cityLoc, date: pretty(date, bcp) })}</h1>
        <p className="mt-2 max-w-3xl text-sm text-ink-soft">{lead}</p>
      </header>

      <section className="grid grid-cols-2 gap-2.5 sm:grid-cols-4" aria-label={s("dateMetaTitle", { city: cityLoc, date: shortD(date, bcp) })}>
        {stats.map((st) => (
          <div key={st.label} className="rounded-3xl glass p-4">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{st.label}</div>
            <div className="tnum mt-1 text-2xl font-bold" style={{ color: st.accent }}>{st.value}</div>
          </div>
        ))}
      </section>

      {day.strip.length > 1 && (
        <section className="rounded-3xl glass p-5" aria-label={s("dateAround", { date: shortD(date, bcp) })}>
          <h2 className="text-sm font-semibold text-ink">{s("dateAround", { date: shortD(date, bcp) })}</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[360px] text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wide text-ink-dim">
                  <th className="pb-2 font-semibold">{s("thMonth") === "Month" ? "Day" : s("crumb")}</th>
                  <th className="pb-2 text-right font-semibold">{s("dateHigh")}</th>
                  <th className="pb-2 text-right font-semibold">{s("dateLow")}</th>
                  <th className="pb-2 text-right font-semibold">{s("thRain")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {day.strip.map((st) => (
                  <tr key={st.date} className={st.date === date ? "font-semibold" : undefined}>
                    <td className="py-2 text-ink">{shortD(st.date, bcp)}{st.date === date ? " ·" : ""}</td>
                    <td className="tnum py-2 text-right" style={{ color: tempColor(st.max) }}>{num(st.max)} °C</td>
                    <td className="tnum py-2 text-right text-ink-soft">{num(st.min)} °C</td>
                    <td className="tnum py-2 text-right text-ink-soft">{num(st.precip)} mm</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <AdInArticle />

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{s("dateMoreTitle", { city: cityLoc })}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={histPath} className="inset-surface rounded-full px-3 py-1.5 text-xs font-medium text-brand transition hover:text-ink">{s("dateLink12mo")}</Link>
          <Link href={`${prefix}/climate/${citySlug(city)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{s("dateLinkClimate")}</Link>
          <Link href={`${prefix}${cityPath(city)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{s("dateLinkForecast")}</Link>
        </div>
      </section>
      <FaqList faqs={faqs} lang={lang} />
      <AdBanner />
    </div>
  );
}
