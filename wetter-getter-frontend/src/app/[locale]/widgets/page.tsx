import type { Metadata } from "next";
import { sectionMetadata } from "@/lib/seo";
import { resolvePage } from "@/lib/page-utils";
import { getForecast } from "@/lib/api";
import { getDict } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { PageHeader } from "@/components/ui/PageHeader";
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
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title={dict.nav.widgets} subtitle={dict.pages.widgetsSub} />
      <WidgetBuilder dict={dict} locale={locale} city={city} forecast={forecast} />
    </div>
  );
}
