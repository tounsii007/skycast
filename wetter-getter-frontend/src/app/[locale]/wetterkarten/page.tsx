import type { Metadata } from "next";
import { sectionMetadata } from "@/lib/seo";
import { resolvePage } from "@/lib/page-utils";
import { getDict } from "@/i18n/dictionaries";
import { isLocale } from "@/i18n/config";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionCrumbs } from "@/components/ui/SectionCrumbs";
import { LeafletMap } from "@/components/map/LeafletMap";
import { AdBanner, AdMobileBanner } from "@/components/ads";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const l = isLocale(locale) ? locale : "de";
  const dict = getDict(l);
  return sectionMetadata(l, "wetterkarten", dict.nav.maps, dict.pages.mapsSub);
}

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string>> }) {
  const { dict, locale, city } = await resolvePage(params, searchParams);
  return (
    <div className="mx-auto max-w-6xl">
      <SectionCrumbs locale={locale} overview={dict.nav.overview} items={[{ name: dict.nav.maps, path: `/${locale}/wetterkarten` }]} />
      <PageHeader title={`${dict.nav.maps} · ${city.name}`} subtitle={dict.pages.mapsSub} />
      <div className="overflow-hidden rounded-2xl border border-white/10 shadow-glass">
        <LeafletMap lat={city.lat} lon={city.lon} name={city.name} zoom={6} radar cities interactive controls className="h-[62vh] min-h-[420px] w-full" locale={locale} />
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-3 px-1 text-xs text-ink-muted">
        <span>{dict.mapsPage.liveHint}</span>
        <span className="ml-auto">{dict.mapsPage.source}</span>
      </div>
      {/* Ad — strictly BELOW the map + legend (never over the map/controls). */}
      <AdBanner className="mt-4 hidden md:block" context={{ pageType: "maps", position: "below-map" }} />
      <AdMobileBanner className="mt-4" context={{ pageType: "maps", position: "below-map" }} />
    </div>
  );
}
