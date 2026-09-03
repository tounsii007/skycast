import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { SevereView } from "@/components/severe/SevereView";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { AdBanner, AdMobileBanner } from "@/components/ads";

// Localized twin of /severe — see app/(intl)/[lang]/hourly/page.tsx for the pattern.
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return localizedViewMetadata({ view: "severe", lang, titleKey: "page.severeTitle", metaTitleView: "severe", descKey: "page.severeDesc", path: "/severe-weather", ogEyebrow: "Severe Weather", ogSubtitle: "Storm · wind · heat · official alerts" });
}

export default async function LocalizedSeverePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return (
    <div className="pb-6">
      <ViewJsonLd view="severe" lang={lang} />
      <ViewBreadcrumb titleKey="page.severeTitle" className="mb-2" lang={lang} />
      <PageHeading titleKey="page.severeTitle" descKey="page.severeDesc" lang={lang} withPlace />
      <SevereView />
      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="severe" lang={lang} />
      <ViewIntro view="severe" lang={lang} />
      <ViewExplore view="severe" lang={lang} />
    </div>
  );
}
