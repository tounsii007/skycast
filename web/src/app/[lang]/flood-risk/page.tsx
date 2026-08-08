import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { LocalCityCta } from "@/components/seo/LocalCityCta";
import { HubGuide } from "@/components/seo/HubGuide";
import { AdBanner, AdMobileBanner } from "@/components/ads";

// Localized flood-risk hub — the /<lang>/ twin of /flood-risk.
export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return localizedViewMetadata({
    view: "flood-risk",
    lang,
    titleKey: "page.floodRiskTitle",
    descKey: "page.floodRiskDesc",
    path: "/flood-risk",
    ogEyebrow: "Flood Risk",
    ogSubtitle: "GloFAS discharge · ensemble · return levels",
  });
}

export default async function LocalizedFloodRiskHubPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();

  return (
    <div className="pb-6">
      <ViewJsonLd view="flood-risk" lang={lang} />
      <ViewBreadcrumb titleKey="page.floodRiskTitle" className="mb-2" lang={lang} />
      <PageHeading view="flood" titleKey="page.floodRiskTitle" descKey="page.floodRiskDesc" lang={lang} withPlace />
      <LocalCityCta kind="flood-risk" labelKey="page.floodRiskLocalCta" />
      <HubGuide view="flood-risk" />
      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="flood-risk" lang={lang} />
      <ViewIntro view="flood-risk" lang={lang} />
      <ViewExplore view="flood-risk" lang={lang} />
    </div>
  );
}
