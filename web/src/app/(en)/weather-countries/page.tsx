// All-countries index — flattens the ~200-country long tail into one hub so every
// country page is two clicks from the root (root → /weather-countries → /country/<x> → city).
// Server shell (SSR for SEO + the full country-link crawl bridge) + the client CountriesExplorer
// (localized names, flags, live min/max temps, search + continent filter). The English (x-default)
// route; the localized copy lives at /<lang>/weather-countries (app/(intl)/[lang]).
import type { Metadata } from "next";
import Link from "next/link";
import { CountriesExplorer } from "@/components/seo/CountriesExplorer";
import { FaqList } from "@/components/seo/FaqList";
import { countriesHubMetadata, countriesHubLd, countriesSsr, loadCountries } from "@/lib/seo/countries-hub";
import { countriesHubStrings } from "@/lib/seo/countries-hub-i18n";

// 30 min so the per-country temperatures stay reasonably live (they are fetched on each
// regeneration). The country link set itself rarely changes.
export const revalidate = 1800;

export const metadata: Metadata = countriesHubMetadata("en");


export default async function CountriesPage() {
  const { countries, temps } = await loadCountries();
  const s = countriesHubStrings("en");
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: countriesHubLd("en", countries) }} />
      <CountriesExplorer countries={countries} temps={temps} ssr={countriesSsr(countries, "en")} />
      <div className="mt-5">
        <FaqList faqs={s.faq} lang="en" />
      </div>
      {/* Role-clarifying cross-link → distinguishes this country-first hub from the
          city-first /cities directory (reduces internal browse-intent cannibalisation). */}
      <p className="mt-5 text-sm text-ink-soft">
        Know the city already? Jump straight to it in the{" "}
        <Link href="/weather-cities" className="font-medium text-brand hover:underline">cities directory</Link>.
      </p>
    </>
  );
}
