import { TravelExplorer } from "@/components/travel/TravelExplorer";
import { ExploreSection } from "@/components/travel/ExploreSection";
import { PageHeading } from "@/components/shell/PageHeading";
import { AdBanner, AdMobileBanner } from "@/components/ads";

export default function TravelPage() {
  return (
    <div className="pb-6">
      <PageHeading titleKey="page.travelTitle" descKey="page.travelDesc" />
      {/* Backend /explore — live "best weather today" quick picks (cities/beaches/ski). */}
      <ExploreSection />
      <TravelExplorer />
      {/* Ad — below the travel ranking grid, before the footer. */}
      <AdBanner />
      <AdMobileBanner />
    </div>
  );
}
