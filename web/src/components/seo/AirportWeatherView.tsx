import type { Metadata } from "next";
import { tint } from "@/lib/colors";
import Link from "next/link";
import { notFound } from "next/navigation";
import { airportByIata, airportPath, nearbyAirports } from "@/lib/seo/airports";
import { countryName, countrySlug, cityPath } from "@/lib/seo/place-format";
import { nearestCityToCoord } from "@/lib/db/seo";
import { getForecastCached, timezoneForCoords } from "@/lib/seo/air-cached";
import { hasForecastData } from "@/lib/seo/data-quality";
import { estimateCeilingFt, flightCategory, categoryColor } from "@/lib/flugwetter";
import { operability, delayRisk, aviationWarnings } from "@/lib/seo/aviation-ops";
import { AirportOps } from "@/components/seo/AirportOps";
import { dewPoint, compass, fmtNum } from "@/lib/units";
import { weatherInfo, conditionLabel } from "@/lib/weather-codes";
import { AirportPlanes } from "@/components/seo/AirportPlanes";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { SITE_URL } from "@/lib/site";
import { BCP47, isRtlLang, localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { apStr, hasAirportLocale } from "@/lib/seo/airport-locales";
import { ogCityImage } from "@/lib/seo/og-url";
import { airportLd, airportBreadcrumbLd, webPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { FreshnessNote } from "@/components/seo/FreshnessNote";

const round = (n: number) => Math.round(n);
const CAT_KEY: Record<string, string> = { VFR: "catVFR", MVFR: "catMVFR", IFR: "catIFR", LIFR: "catLIFR" };
const normIata = (iata: string) => iata.replace(/-airport$/i, "");

export async function airportWeatherMetadata(iata: string, lang: PageLang): Promise<Metadata> {
  const a = airportByIata(normIata(iata));
  if (!a) return { title: "Airport weather — not found" };
  const s = (k: string, v?: Record<string, string | number>) => apStr(lang, k, v);
  const country = localizedCountry(a.countryCode, lang, countryName(a.countryCode));
  const title = s("metaTitle", { airport: a.name, iata: a.iata });
  const description = s("metaDesc", { airport: a.name, iata: a.iata, country });
  const enPath = airportPath(a);
  const translated = lang !== "en" && hasAirportLocale(lang);
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${enPath}`;
  const images = ogCityImage(`${a.name} (${a.iata})`, countryName(a.countryCode), (translated ? lang : "en"), title, undefined, "Aviation");
  const fc = await getForecastCached(a.lat, a.lon, await timezoneForCoords(a.lat, a.lon));
  const hasData = hasForecastData(fc);
  return {
    title,
    description,
    robots: hasData ? undefined : { index: false, follow: true },
    alternates: hasData ? { canonical, languages: localizedHreflang(enPath, SITE_URL, hasAirportLocale) } : { canonical },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export async function AirportWeatherView({ iata, lang }: { iata: string; lang: PageLang }) {
  const a = airportByIata(normIata(iata));
  if (!a) notFound();
  const bcp = BCP47[lang];
  const rtl = isRtlLang(lang);
  const prefix = lang === "en" ? "" : `/${lang}`;
  const s = (k: string, v?: Record<string, string | number>) => apStr(lang, k, v);
  const num = (n: number) => fmtNum(n, bcp, { maximumFractionDigits: 0 });
  const country = localizedCountry(a.countryCode, lang, countryName(a.countryCode));
  const near = nearbyAirports(a.lat, a.lon, 6, a.iata);
  const nearCity = await nearestCityToCoord(a.lat, a.lon);
  const apath = `${prefix}${airportPath(a)}`;

  const fc = await getForecastCached(a.lat, a.lon, await timezoneForCoords(a.lat, a.lon));

  if (!fc || !hasForecastData(fc)) {
    const ld = jsonLdScript([airportBreadcrumbLd(a), airportLd(a)]);
    return (
      <div dir={rtl ? "rtl" : "ltr"} className="pb-6">
        <SetPagePlace name={`${a.name} (${a.iata})`} countryCode={a.countryCode} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{s("h1", { airport: a.name, iata: a.iata })}</h1>
        <p className="mt-3 max-w-2xl text-sm text-ink-dim">{s("fallbackBody")}</p>
      </div>
    );
  }

  const c = fc.current;
  const dew = dewPoint(c.temperature, c.humidity);
  const ceilingFt = estimateCeilingFt(c.temperature, dew, c.cloudCover);
  const visSm = c.visibility > 0 ? c.visibility / 1609.34 : 10;
  const cat = flightCategory(ceilingFt, visSm);
  const catColor = categoryColor(cat);
  const catDesc = s(CAT_KEY[cat] ?? "catVFR");
  const cond = conditionLabel(weatherInfo(c.weatherCode).kind, lang);
  const visKm = c.visibility > 0 ? round(c.visibility / 1000) : null;

  // Iteration 1 — operational status derived from the surface forecast (pure, tested).
  const opsInput = {
    windKmh: c.windSpeed, gustKmh: c.windGusts, visM: c.visibility,
    precipMm: c.precipitation, weatherCode: c.weatherCode, tempC: c.temperature,
  };
  const ops = operability(opsInput);
  const delay = delayRisk(opsInput);
  const warnings = aviationWarnings(opsInput);

  const summary = s("summary", {
    airport: a.name, iata: a.iata, country, temp: num(c.temperature), cond: cond.toLowerCase(),
    wind: num(c.windSpeed), dir: compass(c.windDirection),
    vis: visKm != null ? s("visClause", { visKm: num(visKm) }) : "", catDesc,
  });

  const facts: Array<[string, string]> = [
    [s("factVisibility"), visKm != null ? `${num(visKm)} km` : "—"],
    [s("factCeiling"), Number.isFinite(ceilingFt) ? `${num(ceilingFt)} ft` : s("ceilingUnlimited")],
    [s("factWind"), `${num(c.windSpeed)} km/h ${compass(c.windDirection)}`],
    [s("factGusts"), c.windGusts > c.windSpeed ? `${num(c.windGusts)} km/h` : "—"],
    [s("factCloud"), `${num(c.cloudCover)} %`],
    [s("factTemp"), `${num(c.temperature)} °C`],
    [s("factDew"), `${num(dew)} °C`],
    [s("factPressure"), `${num(c.pressure)} hPa`],
  ];

  const faqs = [
    { q: s("faqCatQ", { airport: a.name, iata: a.iata }), a: s("faqCatA", { cat, catDesc }) },
    { q: s("faqWeatherQ", { airport: a.name }), a: summary },
    { q: s("faqLocQ", { airport: a.name }), a: s("faqLocA", { airport: a.name, iata: a.iata, country, nearClause: nearCity ? s("faqLocNear", { city: localizedCity(nearCity.name, lang) }) : "" }) },
    { q: s("faqMetarQ"), a: s("faqMetarA") },
  ];
  const ldFull = jsonLdScript([
    airportBreadcrumbLd(a),
    airportLd(a),
    webPageLd({ path: apath, name: `${a.name} Airport (${a.iata}) Weather`, dateModified: new Date().toISOString(), inLanguage: bcp }),
    faqLd(faqs),
  ]);

  return (
    <div dir={rtl ? "rtl" : "ltr"} className="space-y-5 pb-6">
      <SetPagePlace name={`${a.name} (${a.iata})`} countryCode={a.countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldFull }} />

      <nav className="text-xs text-ink-dim" aria-label="Breadcrumb">
        <Link href={prefix || "/"} className="transition hover:text-ink">{s("home")}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <Link href={`${prefix}/country/${countrySlug(a.countryCode)}`} className="transition hover:text-ink">{country}</Link>
        <span className="mx-1.5 opacity-40">/</span>
        <span className="text-ink-soft">{a.iata}</span>
      </nav>

      <header className="relative min-h-[7.5rem]">
        <AirportPlanes accent={categoryColor(cat)} />
        <div className="relative z-10">
          <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{s("h1", { airport: a.name, iata: a.iata })}</h1>
          <p className="mt-2 max-w-3xl text-sm text-ink-soft">{summary}</p>
        </div>
      </header>

      <AdBanner />
      <AdMobileBanner />

      <section className="rounded-3xl glass p-5" aria-label={s("flightCategory")}>
        <div className="flex items-center gap-4">
          <span className="grid size-16 shrink-0 place-items-center rounded-2xl text-2xl font-bold tracking-tight" style={{ background: `${tint(catColor, 12)}`, color: catColor }}>{cat}</span>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{s("flightCategory")}</div>
            <div className="text-lg font-semibold text-ink">{cat}</div>
            <div className="text-sm text-ink-dim">{s("conditionsAre", { catDesc })}</div>
          </div>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {facts.map(([k, v], i) => (
            <div key={k} className="inset-surface animate-rise rounded-2xl px-3 py-2.5 transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.05]" style={{ animationDelay: `${i * 0.05}s` }}>
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-ink-dim">{k}</dt>
              <dd className="tnum mt-1 text-sm font-medium text-ink">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-[11px] text-ink-dim">{s("estimateNote")}</p>
      </section>

      {/* Iteration 1 — takeoff/landing traffic light, delay-risk meter, animated warnings. */}
      <AirportOps lang={lang} ops={ops} delay={delay} warnings={warnings} />

      <section className="rounded-3xl glass p-5" aria-label={s("nearbyAirports")}>
        <h2 className="text-sm font-semibold text-ink">{s("nearbyAirports")}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {near.map((n) => (
            <Link key={n.iata} href={`${prefix}${airportPath(n)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30">{n.name} ({n.iata})</Link>
          ))}
        </div>
      </section>

      {nearCity && (
        <section className="rounded-3xl glass p-5" aria-label={s("weatherNear", { airport: a.name })}>
          <h2 className="text-sm font-semibold text-ink">{s("weatherNear", { airport: a.name })}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href={`${prefix}${cityPath(nearCity)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30">{s("linkCityWeather", { city: localizedCity(nearCity.name, lang) })}</Link>
            <Link href={`${prefix}/country/${countrySlug(a.countryCode)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-white/[0.06] hover:text-ink hover:ring-1 hover:ring-brand/30">{s("linkAllCities", { country })}</Link>
          </div>
        </section>
      )}

      <section className="rounded-3xl glass p-5" aria-label={s("faqTitle")}>
        <h2 className="text-sm font-semibold text-ink">{s("faqTitle")}</h2>
        <div className="mt-2 divide-y divide-white/[0.06]">
          {faqs.map((f, i) => (
            <details key={i} className="group py-3 first:pt-0 last:pb-0">
              <summary className="cursor-pointer list-none text-sm font-medium text-ink marker:hidden">{f.q}</summary>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
      <FreshnessNote lang={lang} />
    </div>
  );
}
