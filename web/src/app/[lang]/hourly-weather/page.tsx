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
import { getForecastDirect } from "@/lib/forecast-server";
import { timezoneForCoords } from "@/lib/seo/air-cached";
import { DEFAULT_ANCHOR } from "@/lib/weather/anchor-cities";
import { hourlyRows } from "@/lib/weather/table-rows";
import { AccessibleForecastTable } from "@/components/weather/AccessibleForecastTable";
import { ExampleUntilLocated } from "@/components/dashboard/ExampleUntilLocated";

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

  let exampleRows: ReturnType<typeof hourlyRows> = [];
  try {
    const fc = await getForecastDirect(DEFAULT_ANCHOR.lat, DEFAULT_ANCHOR.lon, 1800, await timezoneForCoords(DEFAULT_ANCHOR.lat, DEFAULT_ANCHOR.lon));
    exampleRows = hourlyRows(fc, 24);
  } catch {
    /* upstream throttled → omit example */
  }

  return (
    <div className="pb-6">
      <ViewJsonLd view="hourly" lang={lang} />
      <ViewBreadcrumb titleKey="page.hourlyTitle" className="mb-2" lang={lang} />
      <PageHeading titleKey="page.hourlyTitle" descKey="page.hourlyDesc" lang={lang} />
      <ViewIntro view="hourly" lang={lang} />
      <FreshnessNote lang={lang} className="mb-4" />
      {exampleRows.length > 0 && (
        <ExampleUntilLocated>
          <AccessibleForecastTable
            kind="hourly"
            rows={exampleRows}
            lang={lang}
            caption={`Hourly forecast example — ${DEFAULT_ANCHOR.name}, ${DEFAULT_ANCHOR.country}`}
            summary="the next 24 hours; allow location above for your own city"
          />
        </ExampleUntilLocated>
      )}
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
      <ViewExplore view="hourly" lang={lang} />
    </div>
  );
}
