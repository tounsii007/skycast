import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { ProBoard } from "@/components/pro/ProBoard";
import { ProFaq } from "@/components/pro/ProFaq";
import { ProIntro } from "@/components/pro/ProIntro";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { proFaq, hasProLocale } from "@/lib/pro-faq";
import { tstr } from "@/lib/i18n-server";
import { faqLd, softwareAppLd, trailLd, jsonLdScript } from "@/lib/seo/jsonld";
import { CONTENT_EPOCH } from "@/lib/seo/lastmod";

// Localized twin of /professional-weather. /professional-weather lives outside VIEW_SEO (its copy is in lib/pro-faq), so the
// metadata builder gets an explicit hasProLocale predicate. Same maps policy as the other
// app-views: translated → self-canonical /<lang>/professional-weather, untranslated → English /professional-weather.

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
  return localizedViewMetadata({
    view: "pro",
    lang,
    titleKey: "page.proTitle",
    metaTitleView: "pro",
    descKey: "page.proDesc",
    path: "/professional-weather",
    ogEyebrow: "Weathervio Pro",
    ogSubtitle: "Solar · wind · aviation · agri · marine",
    isTranslated: hasProLocale,
  });
}

export default async function LocalizedProPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  const prefix = `/${lang}`;
  const faqLdScript = jsonLdScript([
    softwareAppLd({
      name: "Pro Weather Board",
      description:
        "Professional-grade weather board with live charts for 16 metrics: solar radiation, wind energy, aviation flight categories, agriculture (soil) and marine.",
      path: `${prefix}/professional-weather`,
      features: [
        "Solar radiation & PV yield",
        "Wind energy (gusts, 80 m wind)",
        "Aviation flight categories (VFR/MVFR/IFR)",
        "Agriculture: soil moisture & temperature",
        "Marine: waves & swell",
        "Comfort, pressure & visibility",
      ],
      dateModified: `${CONTENT_EPOCH}T00:00:00.000Z`,
    }),
    trailLd([{ name: tstr(lang, "nav.home"), url: `${prefix}/` }, { name: tstr(lang, "page.proTitle"), url: `${prefix}/professional-weather` }]),
    faqLd(proFaq(lang)),
  ]);
  return (
    <div className="pb-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqLdScript }} />
      <ViewBreadcrumb titleKey="page.proTitle" className="mb-2" lang={lang} />
      <PageHeading titleKey="page.proTitle" descKey="page.proDesc" lang={lang} withPlace />
      {/* Data first, the explanatory intro after it and before the FAQ — the same order as every
          other secondary view (v1.26.11). It used to open the page, a screen of text on a phone
          before the first reading (live, 12.09.2026). */}
      <ProBoard />
      <ProIntro lang={lang} />
      <ViewExplore view="pro" lang={lang} />
      {/* Die FAQ steht ZULETZT. Sie beantwortet Fragen, die beim Lesen entstehen, und kann
          deshalb nicht vor dem Inhalt stehen, auf den sie sich bezieht - weder fuer einen
          Leser noch als erstes Gliederungssignal: bis zum 02.10.2026 war die FAQ-Ueberschrift
          auf fuenfzehn Hubs das erste <h2> der Seite. Das FAQPage-JSON-LD ist davon
          unberuehrt - nur die Stelle im DOM aendert sich. */}
      <ProFaq lang={lang} />
    </div>
  );
}
