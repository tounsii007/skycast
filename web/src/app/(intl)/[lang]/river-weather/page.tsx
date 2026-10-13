import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { HubGuide } from "@/components/seo/HubGuide";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewHubLive } from "@/components/seo/ViewHubLive";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { LocalCityCta } from "@/components/seo/LocalCityCta";
import { AdBanner, AdMobileBanner } from "@/components/ads";
import { viewFaqItems, viewIntro } from "@/lib/seo/view-seo";

// Localized river-weather hub — the /<lang>/ twin of /river-weather.
export const revalidate = 1800;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// EMPTY ON PURPOSE: `docker build` passes no WEATHERVIO_BACKEND_ORIGIN (a RUNTIME env, not a
// build arg), so the place store is unreachable there and the reads behind `ViewExplore` come back
// empty. Prerendering would bake that emptiness in and serve it for the whole window.
export function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return localizedViewMetadata({
    view: "river-weather",
    lang,
    titleKey: "page.riverWeatherTitle",
    descKey: "page.riverWeatherDesc",
    path: "/river-weather",
    metaTitleView: "river",
    ogEyebrow: "River Weather",
    ogSubtitle: "Discharge · flow vs. normal · ensemble",
  });
}

export default async function LocalizedRiverWeatherHubPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();

  return (
    <div className="pb-6">
      <ViewJsonLd view="river-weather" lang={lang} />
      <ViewBreadcrumb titleKey="page.riverWeatherTitle" className="mb-2" lang={lang} />
      <PageHeading view="river" titleKey="page.riverWeatherTitle" descKey="page.riverWeatherDesc" lang={lang} withPlace />
      <LocalCityCta kind="river-weather" labelKey="page.riverWeatherLocalCta" />
      <AdBanner />
      <AdMobileBanner />
      <ViewHubLive view="river-weather" lang={lang} />
      {/* Der Lesehilfe-Block. Bis zum 02.10.2026 stand hier der Vermerk, er sei englisch und
          werde deshalb weggelassen — richtig entschieden, aber der Preis war die Haelfte des
          Seiteninhalts auf 33 Sprachfassungen. Jetzt hat er ein Sprachtor: eigene Fassung oder
          gar nichts, nie Englisch unter fremdem hreflang. */}
      <HubGuide view="river-weather" lang={lang} />
      <ViewIntro view="river-weather" intro={viewIntro("river-weather", lang)} lang={lang} />
      <ViewFaq view="river-weather" items={viewFaqItems("river-weather", lang)} lang={lang} />
      <ViewExplore view="river-weather" lang={lang} />
    </div>
  );
}
