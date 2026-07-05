import type { Metadata } from "next";
import { sectionMetadata, SITE } from "@/lib/seo";
import { resolvePage } from "@/lib/page-utils";
import { getForecast } from "@/lib/api";
import { getDict } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionCrumbs } from "@/components/ui/SectionCrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { WidgetBuilder } from "@/components/pages/WidgetBuilder";

export const revalidate = 900;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "de";
  const dict = getDict(l);
  return sectionMetadata(l, "widgets", dict.nav.widgets, dict.pages.widgetsSub);
}

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string>> }) {
  const { locale, dict, city } = await resolvePage(params, searchParams);
  const forecast = await getForecast(city.lat, city.lon);
  // WebApplication schema for the free embeddable weather widget — marks the embed as a
  // citable, linkable asset (the natural-backlink motor) for search + AI discovery.
  const widgetLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${dict.nav.widgets} · WetterGetter.de`,
    applicationCategory: "Weather",
    operatingSystem: "Web (embed)",
    url: `${SITE}/${locale}/widgets`,
    description: dict.pages.widgetsSub,
    isPartOf: { "@id": `${SITE}/#website` },
    publisher: { "@id": `${SITE}/#organization` },
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
  };
  return (
    <div className="mx-auto max-w-5xl">
      <JsonLd data={widgetLd} />
      <SectionCrumbs locale={locale} overview={dict.nav.overview} items={[{ name: dict.nav.widgets, path: `/${locale}/widgets` }]} />
      <PageHeader title={dict.nav.widgets} subtitle={dict.pages.widgetsSub} />
      <WidgetBuilder dict={dict} locale={locale} city={city} forecast={forecast} />
    </div>
  );
}
