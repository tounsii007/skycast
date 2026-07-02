import type { Metadata } from "next";
import { sectionMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { PageHeader } from "@/components/ui/PageHeader";
import { LocationsView } from "@/components/pages/LocationsView";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "de";
  const dict = getDict(l);
  return sectionMetadata(l, "orte", dict.common.editLocation, dict.pages.locationsSub, { noindex: true });
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDict(locale as Locale);
  const title = locale === "de" ? "Orte verwalten" : locale === "fr" ? "Gérer les lieux" : "Manage locations";
  return (
    <div>
      <div className="mx-auto max-w-2xl">
        <PageHeader title={title} subtitle={dict.pages.locationsSub} />
      </div>
      <LocationsView dict={dict} locale={locale as Locale} />
    </div>
  );
}
