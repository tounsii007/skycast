import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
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

// Localized twin of /long-range-forecast — see app/(intl)/[lang]/hourly/page.tsx for the pattern.
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return localizedViewMetadata({ view: "longrange", lang, titleKey: "page.longrangeTitle", descKey: "page.longrangeDesc", path: "/long-range-forecast", ogEyebrow: "Long-Range Outlook", ogSubtitle: "Ensemble · confidence cone" });
}

export default async function LocalizedLongrangePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return (
    <div className="pb-6">
      <ViewJsonLd view="longrange" lang={lang} />
      <ViewBreadcrumb titleKey="page.longrangeTitle" className="mb-2" lang={lang} />
      <PageHeading titleKey="page.longrangeTitle" descKey="page.longrangeDesc" lang={lang} withPlace />
      <LongrangeView />
      {/* Die Beispielvorhersage. Sie stand bis zum 02.10.2026 nur auf der englischen Route
          und war durchgehend hartes Englisch - Spaltennamen, Wochentage, Wetterlage. Damit
          fehlte dem lokalisierten Zwilling genau dieser Block: /de dieser Ansicht trug
          deutlich weniger Woerter als die Vorlage. Jetzt tragen beide ihn, jeder in seiner
          Sprache. */}
      <ViewExampleForecast variant="outlook" days={14} lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <ViewHubLive view="longrange" lang={lang} />
      <ViewIntro view="longrange" lang={lang} />
      <ViewExplore view="longrange" lang={lang} />
      {/* Die FAQ steht ZULETZT. Sie beantwortet Fragen, die beim Lesen entstehen, und kann
          deshalb nicht vor dem Inhalt stehen, auf den sie sich bezieht - weder fuer einen
          Leser noch als erstes Gliederungssignal: bis zum 02.10.2026 war die FAQ-Ueberschrift
          auf fuenfzehn Hubs das erste <h2> der Seite. Das FAQPage-JSON-LD ist davon
          unberuehrt - nur die Stelle im DOM aendert sich. */}
      <ViewFaq view="longrange" lang={lang} />
      {/* Datenhinweis am Ende wie auf der Wetterseite (22.09.2026), nicht zwischen Kopf und Daten. */}
      <FreshnessNote lang={lang} className="mt-6" />
    </div>
  );
}
