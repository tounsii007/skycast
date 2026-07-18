import { HistoryView } from "@/components/history/HistoryView";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { AdBanner, AdRectangle, AdMobileBanner } from "@/components/ads";

export default function HistoryPage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="history" />
      <ViewBreadcrumb titleKey="page.historyTitle" className="mb-2" />
      <PageHeading titleKey="page.historyTitle" descKey="page.historyDesc" />
      <ViewIntro view="history" />
      <HistoryView />
      {/* Ad zone 1 — below the history explorer. Count scales with viewport
          (phone shows the mobile banner, sm+ the leaderboard). Never over data. */}
      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="history" />
      {/* Ad zone 2 — tablet/desktop rectangle between FAQ and explore links. */}
      <AdRectangle />
      <ViewExplore view="history" />
      {/* Ad zone 3 — desktop-only before-footer leaderboard (3rd unit on large screens). */}
      <AdBanner visibilityClassName="hidden lg:block" />
    </div>
  );
}
