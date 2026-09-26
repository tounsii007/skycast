import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewHubLive } from "@/components/seo/ViewHubLive";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { LocalCityCta } from "@/components/seo/LocalCityCta";
import { AdBanner, AdMobileBanner } from "@/components/ads";

// Crawlable river-weather hub: SSR intro + FAQ + WebApplication/FAQPage/Breadcrumb JSON-LD +
// explore links into the per-city /river-weather pages. Same GloFAS source as the flood hub,
// framed around everyday river flow rather than flood risk.
export default async function RiverWeatherIndexPage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="river-weather" />
      <ViewBreadcrumb titleKey="page.riverWeatherTitle" className="mb-2" />
      <PageHeading view="river" titleKey="page.riverWeatherTitle" descKey="page.riverWeatherDesc" withPlace />
      <LocalCityCta kind="river-weather" labelKey="page.riverWeatherLocalCta" />
      <AdBanner />
      <AdMobileBanner />
      <ViewHubLive view="river-weather" lang="en" />
      <ViewIntro view="river-weather" />
      <ViewFaq view="river-weather" />
      <ViewExplore view="river-weather" />
    </div>
  );
}
