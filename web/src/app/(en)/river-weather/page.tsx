import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { HubGuide } from "@/components/seo/HubGuide";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewHubLive } from "@/components/seo/ViewHubLive";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { LocalCityCta } from "@/components/seo/LocalCityCta";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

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
      {/* Der Lesehilfe-Block. Er stand bis zum 02.10.2026 nur auf der englischen Route und
          war hartes Englisch, weshalb die lokalisierten Zwillinge rund die Haelfte ihres
          Inhalts verloren (/de/air-quality 412 gegen 747 Woerter). Sprachen ohne eigene
          Fassung bekommen ihn weiterhin nicht — lieber kein Block als ein englischer. */}
      <HubGuide view="river-weather" lang="en" />
      <ViewIntro view="river-weather" intro={viewIntro("river-weather", "en")} />
      <ViewFaq view="river-weather" items={viewFaqItems("river-weather", "en")} lang="en" />
      <ViewExplore view="river-weather" />
    </div>
  );
}
