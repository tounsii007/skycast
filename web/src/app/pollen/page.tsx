import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { LocalCityCta } from "@/components/seo/LocalCityCta";
import { HubGuide } from "@/components/seo/HubGuide";
import { AdBanner, AdMobileBanner } from "@/components/ads";

// Crawlable pollen hub (hardened like /severe, /climate). Was a noindex LocationRedirect
// shell → now an indexable "pollen forecast" landing page: SSR intro + FAQ + WebApplication/
// FAQPage/Breadcrumb JSON-LD + explore links into the per-city /pollen pages. The visitor's
// local page is one tap away via LocalCityCta (a link, NOT an auto-redirect, so the hub
// itself stays indexable).
export default function PollenIndexPage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="pollen" />
      <ViewBreadcrumb titleKey="page.pollenTitle" className="mb-2" />
      <PageHeading view="pollen" titleKey="page.pollenTitle" descKey="page.pollenDesc" withPlace />
      <LocalCityCta kind="pollen" labelKey="page.pollenLocalCta" />
      <HubGuide view="pollen" />
      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="pollen" />
      <ViewIntro view="pollen" />
      <ViewExplore view="pollen" />
    </div>
  );
}
