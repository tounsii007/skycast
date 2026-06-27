import { FlugwetterView } from "@/components/flugwetter/FlugwetterView";
import { PageHeading } from "@/components/shell/PageHeading";
import { AdBanner, AdMobileBanner } from "@/components/ads";

export default function FlugwetterPage() {
  return (
    <div className="pb-6">
      <PageHeading titleKey="page.flightTitle" descKey="page.flightDesc" />
      <FlugwetterView />
      {/* Ad — below the flight-weather briefing, before the footer. */}
      <AdBanner />
      <AdMobileBanner />
    </div>
  );
}
