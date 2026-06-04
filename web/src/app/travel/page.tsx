import { TravelExplorer } from "@/components/travel/TravelExplorer";
import { PageHeading } from "@/components/shell/PageHeading";

export default function TravelPage() {
  return (
    <div className="pb-6">
      <PageHeading titleKey="page.travelTitle" descKey="page.travelDesc" />
      <TravelExplorer />
    </div>
  );
}
