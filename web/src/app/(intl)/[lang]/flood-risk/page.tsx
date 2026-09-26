import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { PageHeading } from "@/components/shell/PageHeading";
import { ViewIntro } from "@/components/seo/ViewIntro";
import { ViewFaq } from "@/components/seo/ViewFaq";
import { ViewExplore } from "@/components/seo/ViewExplore";
import { ViewHubLive } from "@/components/seo/ViewHubLive";
import { ViewJsonLd } from "@/components/seo/ViewJsonLd";
import { ViewBreadcrumb } from "@/components/seo/ViewBreadcrumb";
import { LocalCityCta } from "@/components/seo/LocalCityCta";
import { AdBanner, AdMobileBanner } from "@/components/ads";

// Localized flood-risk hub — the /<lang>/ twin of /flood-risk.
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
    view: "flood-risk",
    lang,
    titleKey: "page.floodRiskTitle",
    descKey: "page.floodRiskDesc",
    path: "/flood-risk",
    ogEyebrow: "Flood Risk",
    ogSubtitle: "GloFAS discharge · ensemble · return levels",
  });
}

export default async function LocalizedFloodRiskHubPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();

  return (
    <div className="pb-6">
      <ViewJsonLd view="flood-risk" lang={lang} />
      <ViewBreadcrumb titleKey="page.floodRiskTitle" className="mb-2" lang={lang} />
      <PageHeading view="flood" titleKey="page.floodRiskTitle" descKey="page.floodRiskDesc" lang={lang} withPlace />
      <LocalCityCta kind="flood-risk" labelKey="page.floodRiskLocalCta" />
      {/* No HubGuide here: its copy is English-only, so a localized twin omits it — as the localized
          /climate hub does. Until v1.25.98 it put an English section on all 33 language pages. */}
      <AdBanner />
      <AdMobileBanner />
      <ViewHubLive view="flood-risk" lang={lang} />
      <ViewIntro view="flood-risk" lang={lang} />
      <ViewFaq view="flood-risk" lang={lang} />
      <ViewExplore view="flood-risk" lang={lang} />
    </div>
  );
}
