import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { LocalCityCta } from "@/components/seo/LocalCityCta";
import { HubGuide } from "@/components/seo/HubGuide";
import { AdBanner, AdMobileBanner } from "@/components/ads";

// Crawlable air-quality hub (hardened like /pollen, /severe). Was a noindex LocationRedirect
// shell → now an indexable "air quality index" landing page: SSR intro + FAQ + WebApplication/
// FAQPage/Breadcrumb JSON-LD + explore links into the per-city /air-quality pages. The visitor's
// local page is one tap away via LocalCityCta (a link, NOT an auto-redirect, so the hub stays
// indexable).
export default function AirQualityIndexPage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="air-quality" />
      <ViewBreadcrumb titleKey="page.airQualityTitle" className="mb-2" />
      <PageHeading view="air-quality" titleKey="page.airQualityTitle" descKey="page.airQualityDesc" withPlace />
      <LocalCityCta kind="air-quality" labelKey="page.airQualityLocalCta" />
      <HubGuide view="air-quality" />
      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="air-quality" />
      <ViewIntro view="air-quality" />
      <ViewExplore view="air-quality" />
    </div>
  );
}
