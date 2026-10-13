import { ClimateView } from "@/components/climate/ClimateView";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ClimateMethodology } from "@/components/seo/climate/ClimateMethodology";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { HubGuide } from "@/components/seo/HubGuide";
import { AdBanner, AdRectangle, AdMobileBanner } from "@/components/ads";
import { viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

export default function ClimatePage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="climate" />
      <ViewBreadcrumb titleKey="page.climateTitle" className="mb-2" />
      <PageHeading view="climate-risk" titleKey="page.climateTitle" descKey="page.climateDesc" withPlace />
      <HubGuide view="climate" lang="en" />
      <ClimateView />
      {/* Ad zone 1 — below the climate explorer. Count scales with viewport
          (phone shows the mobile banner, sm+ the leaderboard). Never over data. */}
      <AdBanner />
      <AdMobileBanner />
      <ViewIntro view="climate" intro={viewIntro("climate", "en")} />
      {/* Ad zone 2 — tablet/desktop rectangle between FAQ and explore links. */}
      <AdRectangle />

      {/* Second mobile unit — the rectangle above is tablet/desktop only, so without this the
          page went from 3 units on wide screens to 1 on phones, where most of the traffic is.
          Sits between the listing and the closing block, separating sections rather than
          interrupting one. */}
      <AdMobileBanner />
      {/* Canonical home of the CMIP6 methodology — the per-city sub-pages link here
          instead of repeating the full text. */}
      <ClimateMethodology />
      <ViewExplore view="climate" />
      {/* Die FAQ steht ZULETZT. Sie beantwortet Fragen, die beim Lesen entstehen, und kann
          deshalb nicht vor dem Inhalt stehen, auf den sie sich bezieht - weder fuer einen
          Leser noch als erstes Gliederungssignal: bis zum 02.10.2026 war die FAQ-Ueberschrift
          auf fuenfzehn Hubs das erste <h2> der Seite. Das FAQPage-JSON-LD ist davon
          unberuehrt - nur die Stelle im DOM aendert sich. */}
      <ViewFaq view="climate" items={viewFaqItems("climate", "en")} lang="en" />
      {/* Ad zone 3 — desktop-only before-footer leaderboard (3rd unit on large screens). */}
      <AdBanner visibilityClassName="hidden lg:block" />
    </div>
  );
}
