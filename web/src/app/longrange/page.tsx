import { LongrangeView } from "@/components/longrange/LongrangeView";
import { PageHeading } from "@/components/shell/PageHeading";
import { AdBanner, AdMobileBanner } from "@/components/ads";

export default function LongrangePage() {
  return (
    <div className="pb-6">
      <PageHeading titleKey="page.longrangeTitle" descKey="page.longrangeDesc" />
      <LongrangeView />
      {/* Ad — below the 16-day trend + confidence cone, before the footer. */}
      <AdBanner />
      <AdMobileBanner />
    </div>
  );
}
