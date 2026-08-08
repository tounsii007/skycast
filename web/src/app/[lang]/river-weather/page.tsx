import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { LocalCityCta } from "@/components/seo/LocalCityCta";
import { HubGuide } from "@/components/seo/HubGuide";
import { AdBanner, AdMobileBanner } from "@/components/ads";

// Localized river-weather hub — the /<lang>/ twin of /river-weather.
export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return localizedViewMetadata({
    view: "river-weather",
    lang,
    titleKey: "page.riverWeatherTitle",
    descKey: "page.riverWeatherDesc",
    path: "/river-weather",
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
      <HubGuide view="river-weather" />
      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="river-weather" lang={lang} />
      <ViewIntro view="river-weather" lang={lang} />
      <ViewExplore view="river-weather" lang={lang} />
    </div>
  );
}
