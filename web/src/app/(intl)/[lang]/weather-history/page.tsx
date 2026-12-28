import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { HistoryView } from "@/components/history/HistoryView";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewHubLive } from "@/components/seo/ViewHubLive";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { AdBanner, AdRectangle, AdMobileBanner } from "@/components/ads";
import { viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

// Localized twin of the /weather-history HUB (bare route only — hub-only native). Its intro + FAQ
// ship in all 33 languages. Per-place /weather-history/<city> pages stay EN-consolidated.

// ISR-SCHALTER, 10.10.2026. Hinter dem [lang]-Segment rendert eine Route OHNE diesen Export bei
// JEDER Anfrage — nichts erreicht den ISR-Speicher, und das `revalidate` einer Route waere dann
// Dekoration. Der EN-Zwilling braucht ihn nicht, weil er gar keinen dynamischen Parameter hat und
// darum ohnehin vorgerendert wird; GENAU DARIN lag der Unterschied. Gemessen an der Produktion:
// /climate, /about, /severe-weather, /weather-history trugen `x-nextjs-cache`, ihre /de-Zwillinge
// GAR KEINEN Header — elf von elf geprueften Hubs. Volle Notiz: app/(intl)/[lang]/page.tsx.
//
// LEER MIT ABSICHT, wie an jeder anderen Stelle in (intl): `docker build` reicht kein
// WEATHERVIO_BACKEND_ORIGIN durch (eine LAUFZEIT-Variable, kein Build-Argument), also kaemen die
// Lesevorgaenge beim Vorrendern leer zurueck und die Leere waere fuer das ganze Fenster eingebacken.
// Die blosse ANWESENHEIT des Exports ist der Schalter; der erste Abruf fuellt den Speicher.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return localizedViewMetadata({ view: "history", lang, titleKey: "page.historyTitle", descKey: "page.historyDesc", path: "/weather-history", metaTitleView: "history", ogEyebrow: "Weather History", ogSubtitle: "Recent conditions · past weeks" });
}

export default async function LocalizedHistoryPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return (
    <div className="pb-6">
      <ViewJsonLd view="history" lang={lang} />
      <ViewBreadcrumb titleKey="page.historyTitle" className="mb-2" lang={lang} />
      <PageHeading titleKey="page.historyTitle" descKey="page.historyDesc" lang={lang} withPlace />
      <HistoryView />
      <AdBanner />
      <AdMobileBanner />
      <ViewHubLive view="history" lang={lang} />
      <ViewIntro view="history" intro={viewIntro("history", lang)} lang={lang} />
      <ViewFaq view="history" items={viewFaqItems("history", lang)} lang={lang} />
      <AdRectangle />
      <ViewExplore view="history" lang={lang} />
      <AdBanner visibilityClassName="hidden lg:block" />
    </div>
  );
}
