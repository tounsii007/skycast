import { HistoryView } from "@/components/history/HistoryView";
import { PageHeading } from "@/components/shell/PageHeading";

export default function HistoryPage() {
  return (
    <div className="pb-6">
      <PageHeading titleKey="page.historyTitle" descKey="page.historyDesc" />
      <HistoryView />
    </div>
  );
}
