import type { Metadata } from "next";
import { sectionMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { PageHeader } from "@/components/ui/PageHeader";
import { SettingsView } from "@/components/pages/SettingsView";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "de";
  const dict = getDict(l);
  return sectionMetadata(l, "einstellungen", dict.nav.settings, dict.pages.settingsSub, { noindex: true });
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDict(locale as Locale);
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title={dict.nav.settings} subtitle={dict.pages.settingsSub} />
      <SettingsView dict={dict} locale={locale as Locale} />
    </div>
  );
}
