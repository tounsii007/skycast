import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { CountriesExplorer } from "@/components/seo/CountriesExplorer";
import { FaqList } from "@/components/seo/FaqList";
import { countriesHubMetadata, countriesHubLd, countriesTranslated, countriesSsr, loadCountries } from "@/lib/seo/countries-hub";
import { countriesHubStrings } from "@/lib/seo/countries-hub-i18n";
import { hubStrings } from "@/lib/seo/hub-i18n";

export const revalidate = 1800;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// EMPTY ON PURPOSE: `docker build` passes no WEATHERVIO_BACKEND_ORIGIN (a RUNTIME env, not a
// build arg), so the place store is unreachable there and the reads behind `countries-hub` come back
// empty. Prerendering would bake that emptiness in and serve it for the whole window.
export function generateStaticParams() {
  return [];
}

// Localized twin of /weather-countries. Title, description, heading and the four FAQ entries ship
// in all 33 languages (countries-hub-i18n), so a translated language gets a native <title>, a
// self-canonical and a reciprocal hreflang cluster; an unknown one falls back to the English copy.
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isSeoLang(lang)) return {};
  return countriesHubMetadata(lang);
}

export default async function LocalizedCountriesPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  const seed = countriesTranslated(lang) ? lang : "en";
  const { countries, temps } = await loadCountries();
  const s = countriesHubStrings(seed);
  const prefix = seed !== "en" ? `/${seed}` : "";
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: countriesHubLd(seed, countries) }} />
      <CountriesExplorer countries={countries} temps={temps} lang={seed} ssr={countriesSsr(countries, seed)} />
      <div className="mt-5">
        <FaqList faqs={s.faq} lang={seed} />
      </div>
      <p className="mt-5 text-sm text-ink-soft">
        <Link href={`${prefix}/weather-cities`} className="inline-flex min-h-6 items-center font-medium text-brand hover:underline">{hubStrings(seed)("dir.crumb")}</Link>
      </p>
    </>
  );
}
