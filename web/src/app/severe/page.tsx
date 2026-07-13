import { SevereView } from "@/components/severe/SevereView";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { AdBanner, AdMobileBanner } from "@/components/ads";

export default function SeverePage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="severe" />
      <PageHeading titleKey="page.severeTitle" descKey="page.severeDesc" />
      <ViewIntro view="severe" />
      <SevereView />
      {/* Ad — AFTER all active warnings, never between/beside them. */}
      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="severe" />
      <ViewExplore view="severe" />
    </div>
  );
}
