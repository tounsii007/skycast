import { TravelExplorer } from "@/components/travel/TravelExplorer";
import { PageHeading } from "@/components/shell/PageHeading";
import { AdBanner, AdMobileBanner } from "@/components/ads";

export default function TravelPage() {
  return (
    <div className="pb-6">
      <PageHeading titleKey="page.travelTitle" descKey="page.travelDesc" />
      <TravelExplorer />
      {/* Ad — below the travel ranking grid, before the footer. */}
      <AdBanner />
      <AdMobileBanner />
    </div>
  );
}
