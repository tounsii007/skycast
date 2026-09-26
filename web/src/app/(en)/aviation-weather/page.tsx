import { FlugwetterView } from "@/components/flugwetter/FlugwetterView";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { AdBanner, AdMobileBanner } from "@/components/ads";

export default function FlugwetterPage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="aviation" />
      <ViewBreadcrumb titleKey="page.flightTitle" className="mb-2" />
      <PageHeading titleKey="page.flightTitle" descKey="page.flightDesc" withPlace />
      {/* Crawlable intro above the client/geolocation-gated briefing (SSR content). */}
      {/* Visible data-source + freshness cue (SSR EN, the indexable surface). */}
      <FreshnessNote lang="en" className="mb-4" />
      <FlugwetterView />
      {/* Ad — below the flight-weather briefing, before the footer. */}
      <AdBanner />
      <AdMobileBanner />
      {/* Crawlable FAQ (SSR EN for indexing; re-localizes on the client). */}
      <ViewIntro view="aviation" />
      <ViewFaq view="aviation" />
      <ViewExplore view="aviation" />
    </div>
  );
}
