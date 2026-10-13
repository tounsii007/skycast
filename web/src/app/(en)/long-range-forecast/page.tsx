import Link from "next/link";
import { topCityPaths } from "@/lib/db/seo";
import { LongrangeView } from "@/components/longrange/LongrangeView";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewExampleForecast } from "@/components/seo/ViewExampleForecast";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewHubLive } from "@/components/seo/ViewHubLive";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

const titleize = (seg: string) => seg.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

export default async function LongrangePage() {
  // Crawlable index of per-city long-range leaves (turns the hub into a real distributor rather
  // than a lone head-term page). Bounded to the top cities; empty-safe if the store is unreachable.
  const cityLinks = (await topCityPaths(30).catch(() => []))
    .map((p) => ({ href: p.replace("/weather/", "/long-range-forecast/"), label: titleize(p.split("/").pop() ?? "") }))
    .filter((c) => c.label);

  return (
    <div className="pb-6">
      <ViewJsonLd view="longrange" />
      <ViewBreadcrumb titleKey="page.longrangeTitle" className="mb-2" />
      <PageHeading titleKey="page.longrangeTitle" descKey="page.longrangeDesc" withPlace />
      {/* SSR two-week outlook so the page carries real temperature/rain figures. */}
      <ViewExampleForecast variant="outlook" days={14} lang="en" />
      {cityLinks.length > 0 && (
        <section className="mb-4 rounded-3xl glass p-5" aria-label="Long-range forecasts by city">
          <h2 className="text-sm font-semibold text-ink">Long-range forecasts by city</h2>
          <p className="mt-1 text-sm text-ink-soft">A detailed 16-day forecast plus a seasonal outlook for weeks 3–6, for major cities:</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {cityLinks.map((c) => (
              <Link key={c.href} href={c.href} className="chip">{c.label}</Link>
            ))}
          </div>
        </section>
      )}
      <LongrangeView />
      {/* Ad — below the 16-day trend + confidence cone, before the footer. */}
      <AdBanner />
      <AdMobileBanner />
      <ViewHubLive view="longrange" lang="en" />
      <ViewIntro view="longrange" intro={viewIntro("longrange", "en")} />
      <ViewExplore view="longrange" />
      {/* Die FAQ steht ZULETZT. Sie beantwortet Fragen, die beim Lesen entstehen, und kann
          deshalb nicht vor dem Inhalt stehen, auf den sie sich bezieht - weder fuer einen
          Leser noch als erstes Gliederungssignal: bis zum 02.10.2026 war die FAQ-Ueberschrift
          auf fuenfzehn Hubs das erste <h2> der Seite. Das FAQPage-JSON-LD ist davon
          unberuehrt - nur die Stelle im DOM aendert sich. */}
      <ViewFaq view="longrange" items={viewFaqItems("longrange", "en")} lang="en" />
      {/* Datenhinweis am Ende wie auf der Wetterseite (22.09.2026), nicht zwischen Kopf und Daten. */}
      <FreshnessNote lang="en" className="mt-6" />
    </div>
  );
}
