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
import { AdBanner, AdMobileBanner } from "@/components/ads";

// Localized pollen hub — the /<lang>/ twin of /pollen.
//
// This URL used to hold a noindex LocationRedirect shell: the menu entry that bounced a visitor
// to their own city's pollen page. That left every non-English market without a hub at all, while
// the English /pollen had already been converted into a real landing page. "Pollenflug",
// "taux de pollen" and "pollini" are the terms people actually search, and none of them had a
// page that could rank.
//
// It now mirrors the English hub: SSR intro + guide + FAQ, self-canonical, reciprocal hreflang,
// and the visitor's own city one tap away through LocalCityCta — a LINK, not an auto-redirect,
// because the redirect is precisely what made this URL unindexable.
export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return localizedViewMetadata({
    view: "pollen",
    lang,
    titleKey: "page.pollenTitle",
    descKey: "page.pollenDesc",
    path: "/pollen",
    ogEyebrow: "Pollen & Allergy",
    ogSubtitle: "Grass · birch · ragweed · risk & outlook",
  });
}

export default async function LocalizedPollenHubPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();

  return (
    <div className="pb-6">
      <ViewJsonLd view="pollen" lang={lang} />
      <ViewBreadcrumb titleKey="page.pollenTitle" className="mb-2" lang={lang} />
      <PageHeading view="pollen" titleKey="page.pollenTitle" descKey="page.pollenDesc" lang={lang} />
      <LocalCityCta kind="pollen" labelKey="page.pollenLocalCta" />
      <ViewIntro view="pollen" lang={lang} />
      <AdBanner />
      <AdMobileBanner />
      <ViewFaq view="pollen" lang={lang} />
      <ViewExplore view="pollen" lang={lang} />
    </div>
  );
}
