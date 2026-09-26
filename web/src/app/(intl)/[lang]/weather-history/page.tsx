import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { HistoryView } from "@/components/history/HistoryView";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewHubLive } from "@/components/seo/ViewHubLive";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { AdBanner, AdRectangle, AdMobileBanner } from "@/components/ads";

// Localized twin of the /weather-history HUB (bare route only — hub-only native). Its intro + FAQ
// ship in all 33 languages. Per-place /weather-history/<city> pages stay EN-consolidated.
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return localizedViewMetadata({ view: "history", lang, titleKey: "page.historyTitle", descKey: "page.historyDesc", path: "/weather-history", ogEyebrow: "Weather History", ogSubtitle: "Recent conditions · past weeks" });
}

export default async function LocalizedHistoryPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return (
    <div className="pb-6">
      <ViewJsonLd view="history" lang={lang} />
      <ViewBreadcrumb titleKey="page.historyTitle" className="mb-2" lang={lang} />
      <PageHeading titleKey="page.historyTitle" descKey="page.historyDesc" lang={lang} withPlace />
      <HistoryView />
      <AdBanner />
      <AdMobileBanner />
      <ViewHubLive view="history" lang={lang} />
      <ViewIntro view="history" lang={lang} />
      <ViewFaq view="history" lang={lang} />
      <AdRectangle />
      <ViewExplore view="history" lang={lang} />
      <AdBanner visibilityClassName="hidden lg:block" />
    </div>
  );
}
