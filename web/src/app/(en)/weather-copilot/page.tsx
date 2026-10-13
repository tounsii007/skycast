import { CopilotClient } from "@/components/copilot/CopilotClient";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewExampleForecast } from "@/components/seo/ViewExampleForecast";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { AdBanner, AdRectangle, AdMobileBanner } from "@/components/ads";
import { viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

// Server component: the interactive chat lives in CopilotClient (client), so the page
// can render structured data + a crawlable intro/FAQ into the SSR HTML — the copilot
// board itself hydrates client-side and is not indexable on its own.
export default function CopilotPage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="copilot" />
      <ViewBreadcrumb titleKey="page.copilotTitle" className="mb-2" />
      <PageHeading titleKey="page.copilotTitle" descKey="page.copilotDesc" className="mb-3" />
      {/* SSR daily conditions so the copilot page is not a data-free description. */}
      <ViewExampleForecast variant="conditions" lang="en" />
      {/* Visible data-source + freshness cue (SSR EN, the indexable surface). */}
      <FreshnessNote lang="en" className="mb-4" />
      <CopilotClient />
      {/* Ad zone 1 — BELOW the chat board (never over it). The ad COUNT scales with the
          viewport: phone shows the mobile banner only, sm+ shows the leaderboard. */}
      <AdBanner />
      <AdMobileBanner />
      <ViewIntro view="copilot" intro={viewIntro("copilot", "en")} />
      {/* Ad zone 2 — a tablet/desktop rectangle between FAQ and the explore links. */}
      <AdRectangle />

      {/* Second mobile unit — the rectangle above is tablet/desktop only, so without this the
          page went from 3 units on wide screens to 1 on phones, where most of the traffic is.
          Sits between the listing and the closing block, separating sections rather than
          interrupting one. */}
      <AdMobileBanner />
      <ViewExplore view="copilot" />
      {/* Die FAQ steht ZULETZT. Sie beantwortet Fragen, die beim Lesen entstehen, und kann
          deshalb nicht vor dem Inhalt stehen, auf den sie sich bezieht - weder fuer einen
          Leser noch als erstes Gliederungssignal: bis zum 02.10.2026 war die FAQ-Ueberschrift
          auf fuenfzehn Hubs das erste <h2> der Seite. Das FAQPage-JSON-LD ist davon
          unberuehrt - nur die Stelle im DOM aendert sich. */}
      <ViewFaq view="copilot" items={viewFaqItems("copilot", "en")} lang="en" />
      {/* Ad zone 3 — desktop-only before-footer leaderboard (the 3rd unit large screens get). */}
      <AdBanner visibilityClassName="hidden lg:block" />
    </div>
  );
}
