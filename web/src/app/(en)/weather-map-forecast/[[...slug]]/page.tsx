import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { OutlookView } from "@/components/outlook/OutlookView";
import { OutlookCountryLinks } from "@/components/outlook/OutlookCountryLinks";
import { outlookCc, isServableOutlookSlug } from "@/lib/seo/outlook-route";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewExampleForecast } from "@/components/seo/ViewExampleForecast";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { countryName } from "@/lib/seo/place-format";
import { localizedCountry } from "@/lib/place-i18n";
import { tstr } from "@/lib/i18n-server";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

const interp = (s: string, p: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");

/** The renderable country name for slug[0], else "" (bare hub). Gate lives in lib/seo/outlook-route. */
function outlookCountry(slug?: string[]): string {
  const cc = outlookCc(slug);
  return cc ? countryName(cc) : "";
}

// Per-country metadata: /16-day-forecast/<cc> gets a sharp, country-specific title + its own
// canonical so it can rank for the "<country> 16-day forecast" long-tail; /16-day-forecast/<cc>/<day>
// canonicalises back to /16-day-forecast/<cc> (path is built from the cc only, so the day filter
// never spawns a thin duplicate). Bare /16-day-forecast returns {} → inherits the layout hub metadata.
export async function generateMetadata({ params }: { params: Promise<{ slug?: string[] }> }): Promise<Metadata> {
  const { slug } = await params;
  const country = outlookCountry(slug);
  if (!country) return {};
  const cc = (slug![0] || "").toUpperCase();
  // English x-default for /16-day-forecast/<cc> + reciprocal hreflang cluster to the localized
  // /<lang>/16-day-forecast/<cc> twins (titleFor is evaluated per effective language).
  return localizedViewMetadata({
    view: "outlook",
    lang: "en",
    path: `/weather-map-forecast/${cc.toLowerCase()}`,
    titleFor: (l) => interp(tstr(l, "outlook.countryTitle"), { country: localizedCountry(cc, l, countryName(cc)) }),
    descFor: (l) => interp(tstr(l, "outlook.countryDesc"), { country: localizedCountry(cc, l, countryName(cc)) }),
    ogEyebrow: "Weather Forecast Map",
    ogSubtitle: "Country-wide map & 3-day forecast",
  });
}

/**
 * Country outlook with a shareable URL. The optional catch-all serves:
 *   /16-day-forecast                 → resolves the saved/detected country (client-side
 *                              redirect to the canonical URL below)
 *   /16-day-forecast/<cc>            → that country, today
 *   /16-day-forecast/<cc>/<day>      → that country + day (today | tomorrow | in-2-days)
 * e.g. /16-day-forecast/tn/tomorrow. OutlookView validates the params and drives all
 * country/day changes through the router so links and back/forward just work.
 */
export default async function OutlookPage({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  if (!isServableOutlookSlug(slug)) notFound();
  const country = outlookCountry(slug);
  return (
    <div className="pb-6">
      <ViewJsonLd view="outlook" />
      <ViewBreadcrumb titleKey="page.outlookTitle" className="mb-2" />
      {/* Country pages carry a distinct, server-rendered heading (named country) so each
          /16-day-forecast/<cc> is genuinely unique crawlable content, not a title-only duplicate. */}
      {country ? (
        <header className="mb-3">
          <h1 className="text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">{`${country} — Weather Map & Forecast`}</h1>
          <p className="mt-0.5 text-sm text-ink-soft">{`An interactive country-wide weather map for ${country} — temperature, rain, wind and cloud, with a day-by-day forecast for today, tomorrow and the day after.`}</p>
        </header>
      ) : (
        <PageHeading titleKey="page.outlookTitle" descKey="page.outlookDesc" className="mb-3" />
      )}
      {/* The interactive outlook comes FIRST — a visitor sees the map/heatmap without scrolling
          past the description; the evergreen intro prose moves below the FAQ. */}
      <OutlookView routeCc={slug?.[0]} routeDay={slug?.[1]} />
      {/* Ad — below the country outlook heatmap + day cards, never over the map. */}
      <AdBanner />
      <AdMobileBanner />
      {/* Die Beispielvorhersage: echte Messwerte im ausgelieferten HTML, statt einer
          Beschreibung dessen, was der standortgebundene Block darueber zeigen WIRD.
          Sie verschwindet, sobald der Standort feststeht (ExampleUntilLocated). Seit
          v1.36.11 spricht sie die Sprache der Seite, kostet also keine Uebersetzung. */}
      <ViewExampleForecast variant="outlook" lang="en" />
      <ViewIntro view="outlook" intro={viewIntro("outlook", "en")} />
      {/* The only crawlable path to the other country outlooks — see OutlookCountryLinks. */}
      <OutlookCountryLinks current={slug?.[0]} />
      <ViewExplore view="outlook" />
      {/* Die FAQ steht ZULETZT. Sie beantwortet Fragen, die beim Lesen entstehen, und kann
          deshalb nicht vor dem Inhalt stehen, auf den sie sich bezieht - weder fuer einen
          Leser noch als erstes Gliederungssignal: bis zum 02.10.2026 war die FAQ-Ueberschrift
          auf fuenfzehn Hubs das erste <h2> der Seite. Das FAQPage-JSON-LD ist davon
          unberuehrt - nur die Stelle im DOM aendert sich. */}
      <ViewFaq view="outlook" items={viewFaqItems("outlook", "en")} lang="en" />
    </div>
  );
}
