import { SevereView } from "@/components/severe/SevereView";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { SevereCountries } from "@/components/severe/SevereCountries";

export default function SeverePage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="severe" />
      <ViewBreadcrumb titleKey="page.severeTitle" className="mb-2" />
      <SevereView><SevereCountries /></SevereView>
      {/* Ad — AFTER all active warnings, never between/beside them. */}
      <AdBanner />
      <AdMobileBanner />
      <ViewIntro view="severe" />
      <ViewFaq view="severe" />
      <ViewExplore view="severe" />
    </div>
  );
}
