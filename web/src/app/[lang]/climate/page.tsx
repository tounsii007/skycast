import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { ClimateView } from "@/components/climate/ClimateView";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { AdBanner, AdRectangle, AdMobileBanner } from "@/components/ads";

// Localized twin of /climate. climate's intro + FAQ ship in all 33 languages (isViewTranslated),
// so it gets a native <title>, a self-canonical and a reciprocal hreflang cluster. HubGuide is
// English-only, so it is omitted here (ViewIntro + ViewFaq already supply localized crawl copy).
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return localizedViewMetadata({ view: "climate", lang, titleKey: "page.climateTitle", descKey: "page.climateDesc", path: "/climate", ogEyebrow: "Climate & Averages", ogSubtitle: "Temperature · rainfall · records · trend" });
}

export default async function LocalizedClimatePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return (
    <div className="pb-6">
      <ViewJsonLd view="climate" lang={lang} />
      <ViewBreadcrumb titleKey="page.climateTitle" className="mb-2" lang={lang} />
      <PageHeading titleKey="page.climateTitle" descKey="page.climateDesc" lang={lang} />
      <ViewIntro view="climate" lang={lang} />
      <ClimateView />
      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="climate" lang={lang} />
      <AdRectangle />
      <AdMobileBanner />
      <ViewExplore view="climate" lang={lang} />
      <AdBanner visibilityClassName="hidden lg:block" />
    </div>
  );
}
