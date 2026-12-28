import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { LocalCityCta } from "@/components/seo/LocalCityCta";
import { HubGuide } from "@/components/seo/HubGuide";
import { HubPlaceNow } from "@/components/seo/HubPlaceNow";
import { AirLimitsTable } from "@/components/seo/AirLimitsTable";
import { HubAirCities } from "@/components/seo/HubAirCities";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

// Crawlable air-quality hub (hardened like /pollen, /severe). Was a noindex LocationRedirect
// shell → now an indexable "air quality index" landing page: SSR intro + FAQ + WebApplication/
// FAQPage/Breadcrumb JSON-LD + explore links into the per-city /air-quality pages. The visitor's
// local page is one tap away via LocalCityCta (a link, NOT an auto-redirect, so the hub stays
// indexable).
// Live-Werte stehen jetzt SSR auf dieser Seite (HubAirCities holt die Plaketten der
// Staedtelisten), also braucht sie ein Fenster. 1800 s ist dasselbe, mit dem die Ortsseiten
// dieser Familie laufen.
export const revalidate = 1800;

export default function AirQualityIndexPage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="air-quality" />
      <ViewBreadcrumb titleKey="page.airQualityTitle" className="mb-2" />
      <PageHeading view="air-quality" titleKey="page.airQualityTitle" descKey="page.airQualityDesc" withPlace />
      <LocalCityCta kind="air-quality" labelKey="page.airQualityLocalCta" />
      <div className="space-y-5">
        <HubPlaceNow kind="air-quality" lang="en" />
        <HubAirCities kind="air-quality" lang="en" prefix="" />
      </div>
      <HubGuide view="air-quality" lang="en" />
      <AdBanner />
      <AdMobileBanner />
      <ViewIntro view="air-quality" intro={viewIntro("air-quality", "en")} />
      <ViewFaq view="air-quality" items={viewFaqItems("air-quality", "en")} lang="en" />
      {/* Unten, bei der uebrigen Prosa (Nutzerwunsch 18.09.2026): oben gehoert der Platz
          den Messwerten. */}
      <AirLimitsTable lang="en" />
      <ViewExplore view="air-quality" />
    </div>
  );
}
