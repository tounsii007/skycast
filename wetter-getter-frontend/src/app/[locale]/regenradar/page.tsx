import type { Metadata } from "next";
import { sectionMetadata } from "@/lib/seo";
import { Radio } from "lucide-react";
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
  return sectionMetadata(l, "regenradar", dict.nav.radar, dict.pages.radarSub);
}

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string>> }) {
  const { dict, locale, city } = await resolvePage(params, searchParams);
  return (
    <div className="mx-auto max-w-6xl">
      <SectionCrumbs locale={locale} overview={dict.nav.overview} items={[{ name: dict.nav.radar, path: `/${locale}/regenradar` }]} />
      <PageHeader
        title={`${dict.nav.radar} · ${city.name}`}
        subtitle={dict.pages.radarSub}
        right={<span className="flex items-center gap-1.5 rounded-full bg-good/15 px-2.5 py-1 text-xs font-medium text-good"><Radio className="h-3 w-3" /> {dict.common.live}</span>}
      />
      <div className="overflow-hidden rounded-2xl border border-white/10 shadow-glass">
        <LeafletMap lat={city.lat} lon={city.lon} name={city.name} zoom={7} radar cities interactive controls className="h-[62vh] min-h-[420px] w-full" locale={locale} />
      </div>
      <div className="mt-2.5 flex items-center gap-3 px-1 text-xs text-ink-muted">
        <span>{dict.radarPage.precip}:</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-6 rounded" style={{ background: "linear-gradient(90deg,#22c55e,#38bdf8,#facc15,#f97316,#ef4444)" }} /> {dict.radarPage.scale}</span>
        <span className="ml-auto">{dict.radarPage.source}</span>
      </div>
      {/* Ad — strictly BELOW the map + legend (never over the map/controls). */}
      <AdBanner className="mt-4 hidden md:block" context={{ pageType: "maps", position: "below-map" }} />
      <AdMobileBanner className="mt-4" context={{ pageType: "maps", position: "below-map" }} />
    </div>
  );
}
