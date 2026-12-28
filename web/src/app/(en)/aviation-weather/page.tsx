import { FlugwetterView } from "@/components/flugwetter/FlugwetterView";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { AviationHubBoard } from "@/components/seo/AviationHubBoard";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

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
      {/* Messwerte UND Ausgaenge: die Flugkategorie der meistgesuchten Plaetze plus das
          Verzeichnis der Flughafenseiten, auf die dieser Hub der Verteiler ist. Bis zum
          02.10.2026 trug er null Messwerte und null Verweise auf eine Flughafenseite -
          /aviation-weather hat selbst keine Unterseiten, seine Blaetter liegen unter
          /airport-weather, und dorthin zeigte von hier kein einziger Link. */}
      <AviationHubBoard lang="en" />
      {/* Ad — below the flight-weather briefing, before the footer. */}
      <AdBanner />
      <AdMobileBanner />
      {/* Crawlable FAQ (SSR EN for indexing; re-localizes on the client). */}
      <ViewIntro view="aviation" intro={viewIntro("aviation", "en")} />
      <ViewExplore view="aviation" />
      {/* Die FAQ steht ZULETZT. Sie beantwortet Fragen, die beim Lesen entstehen, und kann
          deshalb nicht vor dem Inhalt stehen, auf den sie sich bezieht - weder fuer einen
          Leser noch als erstes Gliederungssignal: bis zum 02.10.2026 war die FAQ-Ueberschrift
          auf fuenfzehn Hubs das erste <h2> der Seite. Das FAQPage-JSON-LD ist davon
          unberuehrt - nur die Stelle im DOM aendert sich. */}
      <ViewFaq view="aviation" items={viewFaqItems("aviation", "en")} lang="en" />
    </div>
  );
}
