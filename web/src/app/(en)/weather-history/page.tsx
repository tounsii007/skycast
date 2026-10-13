import { HistoryView } from "@/components/history/HistoryView";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewHubLive } from "@/components/seo/ViewHubLive";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { AdBanner, AdRectangle, AdMobileBanner } from "@/components/ads";
import { viewFaqItems, viewIntro } from "@/lib/seo/view-seo";
export default async function HistoryPage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="history" />
      <ViewBreadcrumb titleKey="page.historyTitle" className="mb-2" />
      <PageHeading titleKey="page.historyTitle" descKey="page.historyDesc" withPlace />
      <HistoryView />
      {/* Ad zone 1 — below the history explorer. Count scales with viewport
          (phone shows the mobile banner, sm+ the leaderboard). Never over data. */}
      <AdBanner />
      <AdMobileBanner />
      <ViewHubLive view="history" lang="en" />
      <ViewIntro view="history" intro={viewIntro("history", "en")} />
      <ViewFaq view="history" items={viewFaqItems("history", "en")} lang="en" />
      {/* Ad zone 2 — tablet/desktop rectangle between FAQ and explore links, plus a
          second mobile banner so phones get the same 2-ad coverage as the sister hubs
          (weather-copilot / climate); previously phones dropped to a single ad here. */}
      <AdRectangle />
      <AdMobileBanner />
      <ViewExplore view="history" />
      {/* Ad zone 3 — desktop-only before-footer leaderboard (3rd unit on large screens). */}
      <AdBanner visibilityClassName="hidden lg:block" />
    </div>
  );
}
