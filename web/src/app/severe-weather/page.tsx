import { SevereView } from "@/components/severe/SevereView";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { ViewExampleForecast } from "@/components/seo/ViewExampleForecast";

export default function SeverePage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="severe" />
      <ViewBreadcrumb titleKey="page.severeTitle" className="mb-2" />
      <PageHeading titleKey="page.severeTitle" descKey="page.severeDesc" />
      <ViewIntro view="severe" />
      {/* SSR wind/gust/UV example so a crawler sees hazard DATA, not just a description. */}
      <ViewExampleForecast variant="hazard" heading="Example 10-day hazard outlook" />
      <SevereView />
      {/* Ad — AFTER all active warnings, never between/beside them. */}
      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="severe" />
      <ViewExplore view="severe" />
    </div>
  );
}
