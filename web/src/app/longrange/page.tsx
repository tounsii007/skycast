import { LongrangeView } from "@/components/longrange/LongrangeView";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { AdBanner, AdMobileBanner } from "@/components/ads";

export default function LongrangePage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="longrange" />
      <PageHeading titleKey="page.longrangeTitle" descKey="page.longrangeDesc" />
      <ViewIntro view="longrange" />
      <LongrangeView />
      {/* Ad — below the 16-day trend + confidence cone, before the footer. */}
      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="longrange" />
      <ViewExplore view="longrange" />
    </div>
  );
}
