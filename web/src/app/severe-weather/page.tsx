import Link from "next/link";
import { MA } from "@/lib/warnings/sources/meteoalarm";
import { countryName, countrySlug } from "@/lib/seo/place-format";
import { SevereView } from "@/components/severe/SevereView";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { ViewExampleForecast } from "@/components/seo/ViewExampleForecast";

export default function SeverePage() {
  // Crawlable index of the per-country official-warning pages (EUMETNET/Meteoalarm members),
  // sorted by English country name — turns the global hub into a distributor for the
  // '{country} weather warnings' leaves.
  const countryLinks = Object.keys(MA)
    .map((cc) => ({ href: `/severe-weather/${countrySlug(cc)}`, label: countryName(cc) }))
    .filter((c) => c.label)
    .sort((a, b) => a.label.localeCompare(b.label));

  return (
    <div className="pb-6">
      <ViewJsonLd view="severe" />
      <ViewBreadcrumb titleKey="page.severeTitle" className="mb-2" />
      <PageHeading titleKey="page.severeTitle" descKey="page.severeDesc" />
      <ViewIntro view="severe" />
      {/* SSR wind/gust/UV example so a crawler sees hazard DATA, not just a description. */}
      <ViewExampleForecast variant="hazard" heading="Example 10-day hazard outlook" />
      <section className="mb-4 rounded-3xl glass p-5" aria-label="Official weather warnings by country">
        <h2 className="text-sm font-semibold text-ink">Official weather warnings by country</h2>
        <p className="mt-1 text-sm text-ink-soft">Live national alerts from the EUMETNET/Meteoalarm services:</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {countryLinks.map((c) => (
            <Link key={c.href} href={c.href} className="inset-surface rounded-full px-3 py-1.5 text-xs text-ink-soft transition hover:text-ink">{c.label}</Link>
          ))}
        </div>
      </section>
      <SevereView />
      {/* Ad — AFTER all active warnings, never between/beside them. */}
      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="severe" />
      <ViewExplore view="severe" />
    </div>
  );
}
