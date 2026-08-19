import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { TravelExplorer } from "@/components/travel/TravelExplorer";
import { ExploreSection } from "@/components/travel/ExploreSection";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { CityDistributor } from "@/components/seo/CityDistributor";
import { AdBanner, AdMobileBanner } from "@/components/ads";

// Localized twin of /travel-weather — see app/(intl)/[lang]/hourly/page.tsx for the pattern.
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return localizedViewMetadata({ view: "travel", lang, titleKey: "page.travelTitle", descKey: "page.travelDesc", path: "/travel-weather", ogEyebrow: "Travel Weather", ogSubtitle: "Cities · beaches · ski · compare" });
}

export default async function LocalizedTravelPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return (
    <div className="pb-6">
      <ViewJsonLd view="travel" lang={lang} />
      <ViewBreadcrumb titleKey="page.travelTitle" className="mb-2" lang={lang} />
      <PageHeading titleKey="page.travelTitle" descKey="page.travelDesc" lang={lang} />
      <ExploreSection lang={lang} />
      <TravelExplorer lang={lang} />
      {/* Distributor: crawlable destination index → per-city /best-time-to-visit/<city> leaves. */}
      <CityDistributor lang={lang} kind="travel" />
      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="travel" lang={lang} />
      <ViewIntro view="travel" lang={lang} />
      <ViewExplore view="travel" lang={lang} />
    </div>
  );
}
