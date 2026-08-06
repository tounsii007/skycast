import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import { allCountriesDetailed } from "@/lib/db/seo";
import { localizedCountry } from "@/lib/place-i18n";
import { tstr } from "@/lib/i18n-server";
import { localizedHreflang } from "@/lib/seo/i18n-seo";
import { hasWeatherRecordsLocale } from "@/lib/seo/weather-records-i18n";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { ViewExampleForecast } from "@/components/seo/ViewExampleForecast";
import { AdBanner, AdMobileBanner } from "@/components/ads";

// Hub / distributor for the per-country /weather-records/<slug> leaves. The PRO_NAV "records"
// entry links to /weather-records, but only the country leaves existed — so the hub itself 404'd
// (unlike every sibling hub: severe-weather, weather-countries, best-weather all ship an index).
// This restores it. Shared by the bare EN route and its /<lang>/ twin. Fully localized with no new
// i18n keys: the H1/section title reuse nav.records (all 33 langs) and the country names are
// localized via localizedCountry — mirroring the severe-weather hub's country-list pattern.

const PATH = "/weather-records";

/** Translated exactly where the country LEAVES are (so the hub's hreflang cluster matches its
 *  children); English is the canonical base. */
const recordsHubTranslated = (l: string): boolean => l !== "en" && hasWeatherRecordsLocale(l);

/** Localized <head>: a translated language self-canonicals with a reciprocal hreflang cluster;
 *  everything else canonicalises back to the English /weather-records. */
export function weatherRecordsHubMetadata(lang: string): Metadata {
  const translated = recordsHubTranslated(lang);
  const title = `${tstr(lang, "nav.records")} — Weathervio`;
  const description = `Live weather extremes by country — the hottest, coldest, windiest and wettest cities right now, ranked. Pick a country for its current records.`;
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${PATH}`;
  return {
    title,
    description,
    alternates: { canonical, languages: localizedHreflang(PATH, SITE_URL, recordsHubTranslated) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

/** The hub body — an SSR example outlook (so a crawler sees DATA, not just links) plus the
 *  crawlable, name-sorted country grid that bridges to every /weather-records/<slug> leaf. */
export async function WeatherRecordsHub({ lang }: { lang: string }) {
  const countries = (await allCountriesDetailed())
    .map((c) => ({ slug: c.slug, name: localizedCountry(c.cc, lang, c.name) }))
    .filter((c) => c.slug && c.name)
    .sort((a, b) => a.name.localeCompare(b.name));
  const prefix = lang === "en" ? "" : `/${lang}`;
  const title = tstr(lang, "nav.records");
  return (
    <div className="pb-6">
      <ViewBreadcrumb titleKey="nav.records" className="mb-2" lang={lang === "en" ? undefined : lang} />
      <header className="relative mb-4 overflow-hidden rounded-3xl glass p-5 sm:p-6">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{title}</h1>
      </header>
      {/* SSR live example so the hub carries real forecast DATA (non-thin), like the severe hub. */}
      <ViewExampleForecast variant="conditions" heading={title} />
      <section className="mb-4 rounded-3xl glass p-5" aria-label={title}>
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {countries.map((c) => (
            <Link
              key={c.slug}
              href={`${prefix}${PATH}/${c.slug}`}
              className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </section>
      <AdBanner />
      <AdMobileBanner />
    </div>
  );
}
