import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { HourlyStrip } from "@/components/dashboard/HourlyStrip";
import { HourlyTable } from "@/components/dashboard/HourlyTable";
import { DashboardGate } from "@/components/dashboard/DashboardGate";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { CityDistributor } from "@/components/seo/CityDistributor";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { AdBanner, AdMobileBanner } from "@/components/ads";

// Localized twin of /hourly. The /<lang>/hourly URL now renders SSR content in the route
// language (intro, FAQ, heading, breadcrumb, JSON-LD all take `lang`) so it is a genuinely
// localized, indexable page — no longer an English page consolidated to /hourly. Metadata
// self-canonicalises translated languages and folds untranslated ones back to /hourly
// (see localizedViewMetadata). The interactive board (client, geolocation-gated) localizes
// itself after hydration, exactly as on the un-prefixed route.
export const revalidate = 1800;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return localizedViewMetadata({
    view: "hourly",
    lang,
    titleKey: "page.hourlyTitle",
    metaTitleView: "hourly",
    descKey: "page.hourlyDesc",
    path: "/hourly-weather",
    ogEyebrow: "Hourly Forecast",
    ogSubtitle: "Temperature · rain · wind · CSV export",
  });
}

export default async function LocalizedHourlyPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();


  return (
    <div className="pb-6">
      <ViewJsonLd view="hourly" lang={lang} />
      <ViewBreadcrumb titleKey="page.hourlyTitle" className="mb-2" lang={lang} />
      <PageHeading titleKey="page.hourlyTitle" descKey="page.hourlyDesc" lang={lang} withPlace />
      <FreshnessNote lang={lang} className="mb-4" />
      {/* KEIN LONDON-BEISPIEL MEHR. Hier stand eine 24-Zeilen-Tabelle mit Londoner Werten —
          fuer Crawler, fuer Besucher ohne JavaScript und fuer den Moment, bevor der eigene Ort
          aufgeloest ist. Genau dieser Moment war das Problem: die Seite oeffnete mit den Daten
          einer fremden Stadt, und wer nicht auf die Beschriftung sah, las sie als seine eigenen.

          Der crawlbare Inhalt der Ansicht haengt nicht mehr daran: Ueberschrift, Datenhinweis,
          der Staedte-Index, die Beschreibung und die FAQ stehen alle im Server-HTML. Was
          verloren geht, ist eine Tabelle mit Beispielwerten — und ein Grund, sie
          misszuverstehen. */}
      <DashboardGate>
        <div className="grid content-start gap-3 sm:gap-4">
          <HourlyStrip />
          <AdBanner />
          <HourlyTable />
          <AdMobileBanner />
        </div>
      </DashboardGate>
      {/* Distributor: crawlable city index → per-city /weather/<city>/hourly leaves. */}
      <CityDistributor lang={lang} kind="hourly" />
      <ViewFaq view="hourly" lang={lang} />
      <ViewIntro view="hourly" lang={lang} />
      <ViewExplore view="hourly" lang={lang} />
    </div>
  );
}
