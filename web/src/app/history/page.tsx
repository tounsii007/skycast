import { HistoryView } from "@/components/history/HistoryView";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";

export default function HistoryPage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="history" />
      <PageHeading titleKey="page.historyTitle" descKey="page.historyDesc" />
      <ViewIntro view="history" />
      <HistoryView />
      <ViewFaq view="history" />
      <ViewExplore view="history" />
    </div>
  );
}
