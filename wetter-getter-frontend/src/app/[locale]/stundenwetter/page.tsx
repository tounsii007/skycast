import type { Metadata } from "next";
import { resolvePage } from "@/lib/page-utils";
import { getHourlyMinutely } from "@/lib/api";
import { isLocale } from "@/i18n/config";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionCrumbs } from "@/components/ui/SectionCrumbs";
import { HourlyMinuteView } from "@/components/hourly/HourlyMinuteView";
import { SetActiveLocation } from "@/components/providers/SetActiveLocation";
import { sectionMetadata } from "@/lib/seo";
import { hourlyStrings } from "@/lib/hourly-i18n";
import { AdBanner } from "@/components/ads";

export const revalidate = 900; // hourly/minutely data is short-lived

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "de";
  const s = hourlyStrings(l);
  return sectionMetadata(l, "stundenwetter", s.title, s.sub);
}

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string>> }) {
  const { locale, dict, city } = await resolvePage(params, searchParams);
  const s = hourlyStrings(locale);
  const data = await getHourlyMinutely(city.lat, city.lon);
  return (
    <div className="mx-auto max-w-6xl">
      <SetActiveLocation name={city.name} lat={city.lat} lon={city.lon} cc={city.countryCode} />
      <SectionCrumbs locale={locale} overview={dict.nav.overview} items={[{ name: s.title, path: `/${locale}/stundenwetter` }]} />
      <PageHeader title={`${s.title} · ${city.name}`} subtitle={s.sub} />
      <HourlyMinuteView data={data} dict={dict} locale={locale} place={city.name} />
      {/* Ad — final banner before the footer (desktop/tablet). */}
      <AdBanner className="mt-4 hidden md:block" context={{ pageType: "trends", position: "before-footer" }} />
    </div>
  );
}
