import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { countryName } from "@/lib/seo/place-format";
import { localizedCountry } from "@/lib/place-i18n";
import { tstr } from "@/lib/i18n-server";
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
import { viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

const interp = (s: string, p: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? "");

// Localized twin of /16-day-forecast/[[...slug]]. Bare /<lang>/16-day-forecast = localized hub; the
// per-country /<lang>/16-day-forecast/<cc> gets a localized title/H1 (localizedCountry + the
// outlook.country* templates); /<lang>/16-day-forecast/<cc>/<day> canonicalises to /<lang>/16-day-forecast/<cc>.
export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug?: string[] }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  const cc = outlookCc(slug);
  if (!cc) {
    return localizedViewMetadata({ view: "outlook", lang, titleKey: "page.outlookTitle", descKey: "page.outlookDesc", path: "/weather-map-forecast", ogEyebrow: "Weather Forecast Map", ogSubtitle: "Temperature · rain · wind · 3-day forecast" });
  }
  const country = (l: string) => localizedCountry(cc, l, countryName(cc));
  return localizedViewMetadata({
    view: "outlook",
    lang,
    path: `/weather-map-forecast/${cc.toLowerCase()}`,
    titleFor: (l) => interp(tstr(l, "outlook.countryTitle"), { country: country(l) }),
    descFor: (l) => interp(tstr(l, "outlook.countryDesc"), { country: country(l) }),
    ogEyebrow: "Weather Forecast Map",
    ogSubtitle: "Country-wide map & 3-day forecast",
  });
}

export default async function LocalizedOutlookPage({ params }: { params: Promise<{ lang: string; slug?: string[] }> }) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  if (!isServableOutlookSlug(slug)) notFound();
  const cc = outlookCc(slug);
  const cname = cc ? localizedCountry(cc, lang, countryName(cc)) : "";
  return (
    <div className="pb-6">
      <ViewJsonLd view="outlook" lang={lang} />
      <ViewBreadcrumb titleKey="page.outlookTitle" className="mb-2" lang={lang} />
      {cc ? (
        <header className="mb-3">
          <h1 className="text-2xl font-semibold tracking-tight text-ink text-balance hyphens-auto break-words sm:text-3xl">{interp(tstr(lang, "outlook.countryH1"), { country: cname })}</h1>
          <p className="mt-0.5 text-sm text-ink-soft">{interp(tstr(lang, "outlook.countryLead"), { country: cname })}</p>
        </header>
      ) : (
        <PageHeading titleKey="page.outlookTitle" descKey="page.outlookDesc" className="mb-3" lang={lang} />
      )}
      {/* Interactive outlook FIRST (no scrolling past prose); the intro moves below the FAQ. */}
      <OutlookView routeCc={slug?.[0]} routeDay={slug?.[1]} />
      <AdBanner />
      <AdMobileBanner />
      {/* Die Beispielvorhersage: echte Messwerte im ausgelieferten HTML, statt einer
          Beschreibung dessen, was der standortgebundene Block darueber zeigen WIRD.
          Sie verschwindet, sobald der Standort feststeht (ExampleUntilLocated). Seit
          v1.36.11 spricht sie die Sprache der Seite, kostet also keine Uebersetzung. */}
      <ViewExampleForecast variant="outlook" lang={lang} />
      <ViewIntro view="outlook" intro={viewIntro("outlook", lang)} lang={lang} />
      {/* The only crawlable path to the other country outlooks — see OutlookCountryLinks. */}
      <OutlookCountryLinks lang={lang} current={slug?.[0]} />
      <ViewExplore view="outlook" lang={lang} />
      {/* Die FAQ steht ZULETZT. Sie beantwortet Fragen, die beim Lesen entstehen, und kann
          deshalb nicht vor dem Inhalt stehen, auf den sie sich bezieht - weder fuer einen
          Leser noch als erstes Gliederungssignal: bis zum 02.10.2026 war die FAQ-Ueberschrift
          auf fuenfzehn Hubs das erste <h2> der Seite. Das FAQPage-JSON-LD ist davon
          unberuehrt - nur die Stelle im DOM aendert sich. */}
      <ViewFaq view="outlook" items={viewFaqItems("outlook", lang)} lang={lang} />
    </div>
  );
}
