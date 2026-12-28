import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { CopilotClient } from "@/components/copilot/CopilotClient";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewExampleForecast } from "@/components/seo/ViewExampleForecast";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { FreshnessNote } from "@/components/seo/FreshnessNote";
import { AdBanner, AdRectangle, AdMobileBanner } from "@/components/ads";
import { viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

// Localized twin of /weather-copilot — see app/(intl)/[lang]/hourly/page.tsx for the pattern.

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
  return localizedViewMetadata({ view: "copilot", lang, titleKey: "page.copilotTitle", metaTitleView: "copilot", descKey: "page.copilotDesc", path: "/weather-copilot", ogEyebrow: "Weather Copilot", ogSubtitle: "Ask · answers · recommendations" });
}

export default async function LocalizedCopilotPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return (
    <div className="pb-6">
      <ViewJsonLd view="copilot" lang={lang} />
      <ViewBreadcrumb titleKey="page.copilotTitle" className="mb-2" lang={lang} />
      <PageHeading titleKey="page.copilotTitle" descKey="page.copilotDesc" className="mb-3" lang={lang} />
      <FreshnessNote lang={lang} className="mb-4" />
      <CopilotClient />
      {/* Die Beispielvorhersage. Sie stand bis zum 02.10.2026 nur auf der englischen Route
          und war durchgehend hartes Englisch - Spaltennamen, Wochentage, Wetterlage. Damit
          fehlte dem lokalisierten Zwilling genau dieser Block: /de dieser Ansicht trug
          deutlich weniger Woerter als die Vorlage. Jetzt tragen beide ihn, jeder in seiner
          Sprache. */}
      <ViewExampleForecast variant="conditions" lang={lang} />
      {/* Ad count scales with the viewport (phone 1 · tablet 2 · desktop 3) — see /weather-copilot. */}
      <AdBanner />
      <AdMobileBanner />
      <ViewIntro view="copilot" intro={viewIntro("copilot", lang)} lang={lang} />
      <AdRectangle />

      {/* Second mobile unit — the rectangle above is tablet/desktop only, so without this the
          page went from 3 units on wide screens to 1 on phones, where most of the traffic is.
          Sits between the listing and the closing block, separating sections rather than
          interrupting one. */}
      <AdMobileBanner />
      <ViewExplore view="copilot" lang={lang} />
      {/* Die FAQ steht ZULETZT. Sie beantwortet Fragen, die beim Lesen entstehen, und kann
          deshalb nicht vor dem Inhalt stehen, auf den sie sich bezieht - weder fuer einen
          Leser noch als erstes Gliederungssignal: bis zum 02.10.2026 war die FAQ-Ueberschrift
          auf fuenfzehn Hubs das erste <h2> der Seite. Das FAQPage-JSON-LD ist davon
          unberuehrt - nur die Stelle im DOM aendert sich. */}
      <ViewFaq view="copilot" items={viewFaqItems("copilot", lang)} lang={lang} />
      <AdBanner visibilityClassName="hidden lg:block" />
    </div>
  );
}
