import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { resolveCity } from "@/lib/seo-city";
import { SITE, altLanguages, cityPath, countryDisplayName, breadcrumbLd } from "@/lib/seo";
import { cityStaticParams } from "@/lib/city-shared";
import { JsonLd } from "@/components/seo/JsonLd";
import { AirDashboard } from "@/components/air/AirDashboard";

// Indexable per-place air-quality page (/luftqualitaet/{country}/{city}) —
// the long-tail intent "luftqualität {ort}" gets its own URL in every locale.
export const revalidate = 1800;
export const dynamicParams = true;

const SLUG = "luftqualitaet";

export function generateStaticParams() {
  return cityStaticParams("de");
}

type P = Promise<{ locale: string; country: string; city: string }>;
type SP = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ params, searchParams }: { params: P; searchParams: SP }): Promise<Metadata> {
  const { locale, country, city } = await params;
  if (!isLocale(locale)) return {};
  const ref = await resolveCity(country, city, await searchParams);
  if (!ref) return { title: "Not found" };
  const dict = getDict(locale);
  const title = `${dict.cards.airQuality} ${ref.name} – AQI (US), PM2.5, O₃ | WetterGetter.de`;
  const description = `${ref.name}: ${dict.pages.airSub}. ${dict.airPage.scaleTitle}, PM2.5, PM10, NO₂, SO₂, O₃, CO.`;
  const path = (l: string) => `/${l}/${SLUG}/${ref.countrySlug}/${ref.slug}`;
  return {
    title: { absolute: title },
    description,
    // Same quality gate as the /wetter page: thin sub-threshold places stay out of the
    // index here too (previously this section indexed places /wetter deliberately noindexed).
    robots: ref.indexable ? undefined : { index: false, follow: true },
    alternates: { canonical: `${SITE}${path(locale)}`, languages: altLanguages(path) },
    openGraph: { type: "website", title, description, url: `${SITE}${path(locale)}` },
  };
}

export default async function Page({ params, searchParams }: { params: P; searchParams: SP }) {
  const { locale, country, city } = await params;
  if (!isLocale(locale)) notFound();
  const ref = await resolveCity(country, city, await searchParams);
  if (!ref) notFound();
  const dict = getDict(locale as Locale);
  const countryLabel = countryDisplayName(ref.countryCode, locale as Locale) ?? ref.country;

  return (
    <div className="mx-auto max-w-7xl overflow-x-clip">
      <JsonLd
        data={breadcrumbLd([
          { name: dict.nav.overview, url: `${SITE}/${locale}` },
          { name: countryLabel, url: `${SITE}/${locale}/${SLUG}/${ref.countrySlug}/${ref.slug}` },
          { name: ref.name, url: `${SITE}/${locale}/${SLUG}/${ref.countrySlug}/${ref.slug}` },
        ])}
      />
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-1.5 text-sm text-ink-muted">
        <Link href={`/${locale}`} className="hover:text-ink">{dict.nav.overview}</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span>{countryLabel}</span>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-ink">{ref.name}</span>
      </nav>

      <AirDashboard locale={locale as Locale} dict={dict} city={ref} />

      <Link
        href={cityPath(locale as Locale, ref.countrySlug, ref.slug)}
        className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-cyan hover:underline"
      >
        → {dict.premiumPage.currentWeather}: {ref.name}
      </Link>
    </div>
  );
}
