import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { FlugwetterView } from "@/components/flugwetter/FlugwetterView";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { AdBanner, AdMobileBanner } from "@/components/ads";

// Localized twin of /aviation-weather — see app/(intl)/[lang]/hourly/page.tsx for the pattern.
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return localizedViewMetadata({ view: "aviation", lang, titleKey: "page.flightTitle", metaTitleView: "flight", descKey: "page.flightDesc", path: "/aviation-weather", ogEyebrow: "Aviation Weather", ogSubtitle: "VFR · MVFR · IFR · LIFR · ceiling · wind" });
}

export default async function LocalizedAviationPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return (
    <div className="pb-6">
      <ViewJsonLd view="aviation" lang={lang} />
      <ViewBreadcrumb titleKey="page.flightTitle" className="mb-2" lang={lang} />
      <PageHeading titleKey="page.flightTitle" descKey="page.flightDesc" lang={lang} withPlace />
      <FreshnessNote lang={lang} className="mb-4" />
      <FlugwetterView />
      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="aviation" lang={lang} />
      <ViewIntro view="aviation" lang={lang} />
      <ViewExplore view="aviation" lang={lang} />
    </div>
  );
}
