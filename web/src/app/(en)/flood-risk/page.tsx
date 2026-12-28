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

// Crawlable river-flood-risk hub: SSR intro + FAQ + WebApplication/FAQPage/Breadcrumb JSON-LD +
// explore links into the per-city /flood-risk pages. The visitor's local page is one tap away via
// LocalCityCta (a link, NOT an auto-redirect, so the hub stays indexable). Model guidance only —
// the per-city pages carry the prominent official-warning separation.
export default async function FloodRiskIndexPage() {
  return (
    <div className="pb-6">
      <ViewJsonLd view="flood-risk" />
      <ViewBreadcrumb titleKey="page.floodRiskTitle" className="mb-2" />
      <PageHeading view="flood" titleKey="page.floodRiskTitle" descKey="page.floodRiskDesc" withPlace />
      <LocalCityCta kind="flood-risk" labelKey="page.floodRiskLocalCta" />
      <AdBanner />
      <AdMobileBanner />
      <ViewHubLive view="flood-risk" lang="en" />
      {/* Der Lesehilfe-Block. Er stand bis zum 02.10.2026 nur auf der englischen Route und
          war hartes Englisch, weshalb die lokalisierten Zwillinge rund die Haelfte ihres
          Inhalts verloren (/de/air-quality 412 gegen 747 Woerter). Sprachen ohne eigene
          Fassung bekommen ihn weiterhin nicht — lieber kein Block als ein englischer. */}
      <HubGuide view="flood-risk" lang="en" />
      <ViewIntro view="flood-risk" intro={viewIntro("flood-risk", "en")} />
      <ViewFaq view="flood-risk" items={viewFaqItems("flood-risk", "en")} lang="en" />
      <ViewExplore view="flood-risk" />
    </div>
  );
}
