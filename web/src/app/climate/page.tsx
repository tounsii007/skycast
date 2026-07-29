import { ClimateView } from "@/components/climate/ClimateView";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { HubGuide } from "@/components/seo/HubGuide";
import { AdBanner, AdRectangle, AdMobileBanner } from "@/components/ads";

export default function ClimatePage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="climate" />
      <ViewBreadcrumb titleKey="page.climateTitle" className="mb-2" />
      <PageHeading view="climate-risk" titleKey="page.climateTitle" descKey="page.climateDesc" />
      <ViewIntro view="climate" />
      <HubGuide view="climate" />
      <ClimateView />
      {/* Ad zone 1 — below the climate explorer. Count scales with viewport
          (phone shows the mobile banner, sm+ the leaderboard). Never over data. */}
      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="climate" />
      {/* Ad zone 2 — tablet/desktop rectangle between FAQ and explore links. */}
      <AdRectangle />

      {/* Second mobile unit — the rectangle above is tablet/desktop only, so without this the
          page went from 3 units on wide screens to 1 on phones, where most of the traffic is.
          Sits between the listing and the closing block, separating sections rather than
          interrupting one. */}
      <AdMobileBanner />
      <ViewExplore view="climate" />
      {/* Ad zone 3 — desktop-only before-footer leaderboard (3rd unit on large screens). */}
      <AdBanner visibilityClassName="hidden lg:block" />
    </div>
  );
}
