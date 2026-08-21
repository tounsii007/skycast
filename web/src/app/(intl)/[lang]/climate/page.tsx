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
import { ClimateMethodology } from "@/components/seo/climate/ClimateMethodology";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { AdBanner, AdRectangle, AdMobileBanner } from "@/components/ads";

// Localized twin of the /climate HUB (the bare route only — hub-only native, see the proxy).
// Its intro + FAQ ship in all 33 languages, so it gets a native title, a self-canonical and a
// reciprocal hreflang cluster. Per-place /climate/<city> pages stay EN-consolidated (the proxy
// rewrites /<lang>/climate/<city> to the English sub-page). HubGuide is English-only, so omitted.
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
      <PageHeading view="climate-risk" titleKey="page.climateTitle" descKey="page.climateDesc" lang={lang} withPlace />
      <ClimateView />
      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="climate" lang={lang} />
      <ViewIntro view="climate" lang={lang} />
      <AdRectangle />
      <AdMobileBanner />
      {/* Canonical home of the CMIP6 methodology — the per-city sub-pages link here
          instead of repeating the full text. */}
      <ClimateMethodology lang={lang} />
      <ViewExplore view="climate" lang={lang} />
      <AdBanner visibilityClassName="hidden lg:block" />
    </div>
  );
}
