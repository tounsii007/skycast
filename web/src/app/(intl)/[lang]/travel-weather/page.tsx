import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { TravelExplorer } from "@/components/travel/TravelExplorer";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewExampleForecast } from "@/components/seo/ViewExampleForecast";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewHubLive } from "@/components/seo/ViewHubLive";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { CityDistributor } from "@/components/seo/CityDistributor";
import { AdBanner, AdMobileBanner } from "@/components/ads";

// Localized twin of /travel-weather — see app/(intl)/[lang]/hourly/page.tsx for the pattern.
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return localizedViewMetadata({ view: "travel", lang, titleKey: "page.travelTitle", descKey: "page.travelDesc", path: "/travel-weather", ogEyebrow: "Travel Weather", ogSubtitle: "Cities · beaches · ski · compare" });
}

export default async function LocalizedTravelPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return (
    <div className="pb-6">
      <ViewJsonLd view="travel" lang={lang} />
      <ViewBreadcrumb titleKey="page.travelTitle" className="mb-2" lang={lang} />
      <PageHeading titleKey="page.travelTitle" descKey="page.travelDesc" lang={lang} />
      {/* KEIN "Reiseziele mit dem besten Wetter heute" mehr — die Rangliste mit den drei
          Reitern (beste Staedte / Strandfinder / Skigebiete) stand ueber dem eigentlichen
          Reise-Explorer und sagte fast dasselbe: eine nach dem heutigen Wetter sortierte
          Zielliste. Der Explorer darunter kann das auch, nur mit siebzehn Kategorien statt
          drei, mit Umkreis und mit den Filtern.
          Der Ueberschriftstext der Ansicht bleibt; er beschreibt die Seite, nicht den Block. */}
      <TravelExplorer lang={lang} />
      {/* Distributor: crawlable destination index → per-city /best-time-to-visit/<city> leaves. */}
      <CityDistributor lang={lang} kind="travel" />
      <AdBanner />
      <AdMobileBanner />
      {/* Die Beispielvorhersage: echte Messwerte im ausgelieferten HTML, statt einer
          Beschreibung dessen, was der standortgebundene Block darueber zeigen WIRD.
          Sie verschwindet, sobald der Standort feststeht (ExampleUntilLocated). Seit
          v1.36.11 spricht sie die Sprache der Seite, kostet also keine Uebersetzung. */}
      <ViewExampleForecast variant="outlook" days={14} lang={lang} />
      <ViewHubLive view="travel" lang={lang} />
      <ViewIntro view="travel" lang={lang} />
      <ViewFaq view="travel" lang={lang} />
      <ViewExplore view="travel" lang={lang} />
    </div>
  );
}
