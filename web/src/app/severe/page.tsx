import { SevereView } from "@/components/severe/SevereView";
import { PageHeading } from "@/components/shell/PageHeading";
import { AdBanner, AdMobileBanner } from "@/components/ads";

export default function SeverePage() {
  return (
    <div className="pb-6">
      <PageHeading titleKey="page.severeTitle" descKey="page.severeDesc" />
      <SevereView />
      {/* Ad — AFTER all active warnings, never between/beside them. */}
      <AdBanner />
      <AdMobileBanner />
    </div>
  );
}
