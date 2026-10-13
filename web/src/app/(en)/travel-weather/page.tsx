import { TravelExplorer } from "@/components/travel/TravelExplorer";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewExampleForecast } from "@/components/seo/ViewExampleForecast";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewHubLive } from "@/components/seo/ViewHubLive";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { CityDistributor } from "@/components/seo/CityDistributor";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

export default async function TravelPage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="travel" />
      <ViewBreadcrumb titleKey="page.travelTitle" className="mb-2" />
      <PageHeading titleKey="page.travelTitle" descKey="page.travelDesc" />
      {/* Backend /explore — live "best weather today" quick picks (cities/beaches/ski). */}
      <TravelExplorer />
      {/* Distributor: crawlable destination index → per-city /best-time-to-visit/<city> leaves. */}
      <CityDistributor lang="en" kind="travel" />
      {/* Ad — below the travel ranking grid, before the footer. */}
      <AdBanner />
      <AdMobileBanner />
      {/* Die Beispielvorhersage: echte Messwerte im ausgelieferten HTML, statt einer
          Beschreibung dessen, was der standortgebundene Block darueber zeigen WIRD.
          Sie verschwindet, sobald der Standort feststeht (ExampleUntilLocated). Seit
          v1.36.11 spricht sie die Sprache der Seite, kostet also keine Uebersetzung. */}
      <ViewExampleForecast variant="outlook" days={14} lang="en" />
      <ViewHubLive view="travel" lang="en" />
      <ViewIntro view="travel" intro={viewIntro("travel", "en")} />
      <ViewFaq view="travel" items={viewFaqItems("travel", "en")} lang="en" />
      <ViewExplore view="travel" />
    </div>
  );
}
