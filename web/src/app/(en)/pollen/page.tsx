import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { LocalCityCta } from "@/components/seo/LocalCityCta";
import { HubGuide } from "@/components/seo/HubGuide";
import { HubPlaceNow } from "@/components/seo/HubPlaceNow";
import { PollenSeasonCalendar } from "@/components/seo/PollenSeasonCalendar";
import { HubAirCities } from "@/components/seo/HubAirCities";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

// Crawlable pollen hub (hardened like /severe, /climate). Was a noindex LocationRedirect
// shell → now an indexable "pollen forecast" landing page: SSR intro + FAQ + WebApplication/
// FAQPage/Breadcrumb JSON-LD + explore links into the per-city /pollen pages. The visitor's
// local page is one tap away via LocalCityCta (a link, NOT an auto-redirect, so the hub
// itself stays indexable).
// Live-Werte stehen jetzt SSR auf dieser Seite (HubAirCities holt die Plaketten der
// Staedtelisten), also braucht sie ein Fenster. 1800 s ist dasselbe, mit dem die Ortsseiten
// dieser Familie laufen.
export const revalidate = 1800;

export default function PollenIndexPage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="pollen" />
      <ViewBreadcrumb titleKey="page.pollenTitle" className="mb-2" />
      <PageHeading view="pollen" titleKey="page.pollenTitle" descKey="page.pollenDesc" withPlace />
      <LocalCityCta kind="pollen" labelKey="page.pollenLocalCta" />
      {/* Erst die Antwort fuer den Ort des Besuchers, dann der Kalender, dann die Listen —
          die Erklaerkaertchen und die FAQ ruecken hinter den Inhalt, den sie erklaeren. */}
      <div className="space-y-5">
        <HubPlaceNow kind="pollen" lang="en" />
        <HubAirCities kind="pollen" lang="en" prefix="" />
      </div>
      <HubGuide view="pollen" lang="en" />
      <AdBanner />
      <AdMobileBanner />
      <ViewIntro view="pollen" intro={viewIntro("pollen", "en")} />
      <ViewFaq view="pollen" items={viewFaqItems("pollen", "en")} lang="en" />
      {/* Unten, bei der uebrigen Prosa (Nutzerwunsch 18.09.2026): oben gehoert der Platz
          den Messwerten. */}
      <PollenSeasonCalendar lang="en" />
      <ViewExplore view="pollen" />
    </div>
  );
}
