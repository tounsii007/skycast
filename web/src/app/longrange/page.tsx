import { LongrangeView } from "@/components/longrange/LongrangeView";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { AdBanner, AdMobileBanner } from "@/components/ads";

export default function LongrangePage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="longrange" />
      <ViewBreadcrumb titleKey="page.longrangeTitle" className="mb-2" />
      <PageHeading titleKey="page.longrangeTitle" descKey="page.longrangeDesc" />
      <ViewIntro view="longrange" />
      {/* Visible data-source + freshness cue (SSR EN, the indexable surface). */}
      <FreshnessNote lang="en" className="mb-4" />
      <LongrangeView />
      {/* Ad — below the 16-day trend + confidence cone, before the footer. */}
      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="longrange" />
      <ViewExplore view="longrange" />
    </div>
  );
}
