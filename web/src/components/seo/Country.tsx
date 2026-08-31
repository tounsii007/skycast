// Locale-aware country hub — rendered by /country/<slug> (en) and
// /<lang>/country/<slug>. A navigational hub (city list + localized lead), so it
// needs no live fetch. Server component.
import Link from "next/link";
import { countryName, countrySlug, cityPath } from "@/lib/seo/place-format";
import { topCitiesOf, regionsOf } from "@/lib/db/seo";
import { getBriefsSparse } from "@/lib/forecast-server";
import { cachedJson, RANK_BRIEFS_TTL } from "@/lib/server/kv-cache";
import { airportsOf, airportPath } from "@/lib/seo/airports";
import { trailLd, countryLd, itemListLd, webPageLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { localizedCity, localizedCountry, localizedRegion } from "@/lib/place-i18n";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { tstr } from "@/lib/i18n-server";
import { BCP47, isRtlLang, type PageLang } from "@/lib/seo/i18n-seo";
import { CountryCities } from "@/components/seo/CountryCities";
import { FaqList } from "@/components/seo/FaqList";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { SetPagePlace } from "@/components/seo/SetPagePlace";
import { AdBanner, AdInArticle, AdMobileBanner } from "@/components/ads";

export async function Country({ countryCode, lang }: { countryCode: string; lang: PageLang }) {
  // Localized country name for the page language ("Germany" → "Deutschland" on /de) — drives
  // the h1, intro, "Cities in …", "Explore …", regions headings. Falls back to the English name.
  const country = localizedCountry(countryCode, lang, countryName(countryCode));
  const cs = countrySlug(countryCode);
  const cities = await topCitiesOf(countryCode, 60);
  // Live today min/max per city, fetched here in one chunked + met.no-backed batch so EVERY
  // city in the grid has a temperature (the capped client batch dropped the long tail). Keyed
  // by "lat,lon" to match the client component's lookup.
  const cityTemps: Record<string, { min: number; max: number; code: number; isDay: boolean }> = {};
  // Cache the country's city-grid briefs in shared Redis for RANK_BRIEFS_TTL (30 min) — shared
  // across replicas + reused by the best-weather / weather-records rankings for the same country.
  const briefs = await cachedJson(`grid:country:${countryCode}:${cities.length}`, RANK_BRIEFS_TTL, () =>
    getBriefsSparse(cities.map((c) => ({ lat: c.lat, lon: c.lon }))),
  );
  cities.forEach((c, i) => {
    const b = briefs[i];
    if (b) cityTemps[`${c.lat},${c.lon}`] = { min: b.tempMin, max: b.tempMax, code: b.weatherCode, isDay: b.isDay };
  });
  // Surface ALL admin1 regions as inbound links (was 24 — capped US at 24/50, Brazil at 24/27,
  // etc., orphaning the rest of the region hubs). The country hub is the primary discovery path
  // for the region tier, so link the whole set. 64 covers every country's admin1 count.
  const regions = await regionsOf(countryCode, 64);
  const airports = airportsOf(countryCode, 6); // EN-only family; shown on the EN hub
  const prefix = lang === "en" ? "" : `/${lang}`;
  const faqs = [1, 2, 3].map((n) => ({ q: ps(lang, `country.faqQ${n}`, { country }), a: ps(lang, `country.faqA${n}`, { country }) }));
  const ld = jsonLdScript([
    trailLd([
      { name: ps(lang, "common.weatherForecast"), url: prefix || "/" },
      { name: country, url: `${prefix}/country/${cs}` },
    ]),
    countryLd(countryCode, prefix),
    // ItemList of the country's cities — surfaces the city grid to crawlers + makes
    // the hub eligible for a richer result, instead of only a breadcrumb.
    itemListLd(
      ps(lang, "country.cities", { country }),
      cities.map((c) => ({ name: localizedCity(c.name, lang), url: cityPath(c) })),
      prefix,
    ),
    webPageLd({ path: `${prefix}/country/${cs}`, name: ps(lang, "country.h1", { country }), description: ps(lang, "country.metaDesc", { country }), dateModified: new Date().toISOString(), inLanguage: BCP47[lang] }),
    faqLd(faqs),
  ]);

  return (
    <div dir={isRtlLang(lang) ? "rtl" : "ltr"} className="space-y-5 pb-6">
      <SetPagePlace name={country} countryCode={countryCode} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />

      <nav className="text-xs text-ink-dim" aria-label={ps(lang, "common.breadcrumb")}>
        <Link href={prefix || "/"} className="inline-flex min-h-6 items-center transition hover:text-ink">{ps(lang, "common.weatherForecast")}</Link>
        <span className="mx-1.5">/</span>
        <span className="text-ink-soft">{country}</span>
      </nav>

      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{ps(lang, "country.h1", { country })}</h1>
        <p className="mt-2 text-sm text-ink-soft">{ps(lang, "country.metaDesc", { country })}</p>
      </header>

      <section className="rounded-3xl glass p-5">
        <h2 className="text-sm font-semibold text-ink">{ps(lang, "country.explore", { country })}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href={`${prefix}/best-weather/${cs}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30">{ps(lang, "common.bestWeatherNow")} →</Link>
          {/* weather-records graduated to full SEO_NATIVE (localized per-country twins),
              so link it from every language's hub with the localized prefix + label. */}
          <Link href={`${prefix}/weather-records/${cs}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30">{tstr(lang, "nav.records")} →</Link>
        </div>
      </section>

      <section className="rounded-3xl glass p-5" aria-label={ps(lang, "country.cities", { country })}>
        <h2 className="mb-3 text-sm font-semibold text-ink">{ps(lang, "country.cities", { country })}</h2>
        {/* Client grid: localizes city names to the app language + shows a live min/max
            temperature per city + animates in. Paths are precomputed here so the client
            component never imports the 50MB place dataset. */}
        <CountryCities
          cities={cities.map((c) => ({ name: c.name, path: cityPath(c), lat: c.lat, lon: c.lon, cc: c.countryCode }))}
          temps={cityTemps}
          prefix={prefix}
          countryCode={countryCode}
        />
      </section>

      {/* Mid-content ad — this content page shows 2 ads on small/medium. */}
      <AdInArticle />

      {/* Region tier — so admin1 region hubs aren't reachable only via a single city's
          breadcrumb. Localized (the region hub has a /<lang>/ variant). */}
      {regions.length > 0 && (
        <section className="rounded-3xl glass p-5" aria-label={ps(lang, "country.regions", { country })}>
          <h2 className="text-sm font-semibold text-ink">{ps(lang, "country.regions", { country })}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {/* localizedRegion, nicht r.name: die Ortsdatenbank fuehrt admin1 auf ENGLISCH, und
                Intl.DisplayNames kennt keine Verwaltungsebenen. Ungefiltert stand hier auf JEDER
                Sprachfassung "Bavaria", "Lower Saxony", "North Rhine-Westphalia" — und "State of
                Berlin", was in keiner Sprache der Name der Region ist. Dieselbe Funktion raeumt
                auch den englischen Verwaltungszusatz weg ("Free State of Saxony" -> "Sachsen"). */}
            {regions.map((r) => (
              <Link key={r.slug} href={`${prefix}/weather/${cs}/${r.slug}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30">
                {localizedRegion(r.name, lang)}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Airport tier: airport-weather sub-pages ship a localized /<lang> twin
          (SEO_NATIVE_SUBPAGE_ONLY), so link them from EVERY language's hub with the
          localized prefix + heading — real inbound HTML links, not sitemap-only. */}
      {airports.length > 0 && (
        <section className="rounded-3xl glass p-5" aria-label={ps(lang, "country.airports", { country })}>
          <h2 className="text-sm font-semibold text-ink">{ps(lang, "country.airports", { country })}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {/* Der Flughafendatensatz ist englisch: auf /de/country/germany stand "Munich (MUC)".
                localizedCity trifft nur den eindeutigen Fall — Munich -> München, Nuremberg ->
                Nürnberg, Vienna -> Wien — und laesst zusammengesetzte Namen ("Frankfurt Main",
                "Leipzig–Altenburg") unberuehrt, weil sie in keiner Ortstabelle stehen. Kein
                Ratespiel also, sondern derselbe kuratierte Abgleich wie bei den Staedtelisten. */}
            {airports.map((a) => (
              <Link key={a.iata} href={`${prefix}${airportPath(a)}`} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition duration-200 hover:-translate-y-0.5 hover:bg-veil hover:text-ink hover:ring-1 hover:ring-brand/30">
                {localizedCity(a.name, lang)} ({a.iata})
              </Link>
            ))}
          </div>
        </section>
      )}
      {/* FAQ — crawlable Q&A matching the faqLd() above; adds a Rich-Result to the hub. */}
      <FaqList faqs={faqs} lang={lang} />
      {/* Pre-footer ad — after the country's city/region/airport lists. */}
      <AdBanner />
      <AdMobileBanner />
      <FreshnessNote lang={lang} />
    </div>
  );
}
