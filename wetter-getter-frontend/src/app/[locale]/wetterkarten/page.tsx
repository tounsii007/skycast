import type { Metadata } from "next";
import { sectionMetadata } from "@/lib/seo";
import { resolvePage } from "@/lib/page-utils";
import { getDict } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { PageHeader } from "@/components/ui/PageHeader";
import { LeafletMap } from "@/components/map/LeafletMap";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "de";
  const dict = getDict(l);
  return sectionMetadata(l, "wetterkarten", dict.nav.maps, dict.pages.mapsSub);
}

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string>> }) {
  const { dict, locale, city } = await resolvePage(params, searchParams);
  const t = (de: string, en: string, fr: string) => (locale === "de" ? de : locale === "fr" ? fr : en);
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title={`${dict.nav.maps} · ${city.name}`} subtitle={dict.pages.mapsSub} />
      <div className="overflow-hidden rounded-2xl border border-white/10 shadow-glass">
        <LeafletMap lat={city.lat} lon={city.lon} name={city.name} zoom={6} radar cities interactive controls className="h-[62vh] min-h-[420px] w-full" locale={locale} />
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-3 px-1 text-xs text-ink-muted">
        <span>{t("Live-Niederschlagsradar auf realer Karte — Städte in der Nähe eingeblendet.", "Live precipitation radar on a real map — nearby cities shown.", "Radar de précipitations en direct sur une vraie carte — villes proches affichées.")}</span>
        <span className="ml-auto">{t("Radar: RainViewer", "Radar: RainViewer", "Radar : RainViewer")}</span>
      </div>
    </div>
  );
}
