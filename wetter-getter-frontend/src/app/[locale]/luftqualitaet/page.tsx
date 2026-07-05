import type { Metadata } from "next";
import { sectionMetadata } from "@/lib/seo";
import { resolvePage } from "@/lib/page-utils";
import { getDict } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { AirDashboard } from "@/components/air/AirDashboard";
import { SectionCrumbs } from "@/components/ui/SectionCrumbs";

export const revalidate = 1800;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "de";
  const dict = getDict(l);
  return sectionMetadata(l, "luftqualitaet", dict.nav.air, dict.pages.airSub);
}

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string>> }) {
  const { locale, dict, city } = await resolvePage(params, searchParams);
  return (
    <AirDashboard
      locale={locale}
      dict={dict}
      city={city}
      crumbs={<SectionCrumbs locale={locale} overview={dict.nav.overview} items={[{ name: dict.nav.air, path: `/${locale}/luftqualitaet` }]} />}
    />
  );
}
