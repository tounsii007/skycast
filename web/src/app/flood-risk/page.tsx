import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { LocalCityCta } from "@/components/seo/LocalCityCta";
import { HubGuide } from "@/components/seo/HubGuide";
import { AdBanner, AdMobileBanner } from "@/components/ads";

// Crawlable flood-risk hub (mirrors /air-quality). SSR intro + FAQ + WebApplication/FAQPage/
// Breadcrumb JSON-LD + explore links into the per-city /flood-risk pages. The visitor's own
// page is one tap away via LocalCityCta (a link, not an auto-redirect, so the hub stays indexable).
export default function FloodRiskIndexPage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="flood-risk" />
      <ViewBreadcrumb titleKey="page.floodRiskTitle" className="mb-2" />
      <PageHeading titleKey="page.floodRiskTitle" descKey="page.floodRiskDesc" />
      <LocalCityCta kind="flood-risk" labelKey="page.floodRiskLocalCta" />
      <ViewIntro view="flood-risk" />
      <HubGuide view="flood-risk" />
      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="flood-risk" />
      <ViewExplore view="flood-risk" />
    </div>
  );
}
