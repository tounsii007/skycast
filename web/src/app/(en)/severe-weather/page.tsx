import { SevereView } from "@/components/severe/SevereView";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { SevereCountryBoard } from "@/components/seo/SevereCountryBoard";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { ViewExampleForecast } from "@/components/seo/ViewExampleForecast";
import { viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

export default function SeverePage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="severe" />
      <ViewBreadcrumb titleKey="page.severeTitle" className="mb-2" />
      <PageHeading titleKey="page.severeTitle" descKey="page.severeDesc" withPlace />
      {/* SSR wind/gust/UV example so a crawler sees hazard DATA, not just a description. */}
      <ViewExampleForecast variant="hazard" lang="en" />
      {/* Das Laenderverzeichnis - lokalisiert und mit Messwerten. Es stand bis zum
          02.10.2026 nur auf der englischen Seite, festverdrahtet mit englischer Ueberschrift
          und englischen Laendernamen; die 33 lokalisierten Zwillinge trugen es gar nicht und
          hatten damit keinen einzigen Verweis auf die Seiten, fuer die dieser Hub der
          Verteiler ist. /de/severe-weather: 0 Messwerte, 0 Laenderlinks. */}
      <SevereCountryBoard lang="en" />
      <SevereView />
      {/* Ad — AFTER all active warnings, never between/beside them. */}
      <AdBanner />
      <AdMobileBanner />
      <ViewIntro view="severe" intro={viewIntro("severe", "en")} />
      <ViewExplore view="severe" />
      {/* Die FAQ steht ZULETZT. Sie beantwortet Fragen, die beim Lesen entstehen, und kann
          deshalb nicht vor dem Inhalt stehen, auf den sie sich bezieht - weder fuer einen
          Leser noch als erstes Gliederungssignal: bis zum 02.10.2026 war die FAQ-Ueberschrift
          auf fuenfzehn Hubs das erste <h2> der Seite. Das FAQPage-JSON-LD ist davon
          unberuehrt - nur die Stelle im DOM aendert sich. */}
      <ViewFaq view="severe" items={viewFaqItems("severe", "en")} lang="en" />
    </div>
  );
}
