import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { localizedViewMetadata } from "@/lib/seo/app-view-meta";
import { crt } from "@/lib/seo/climate-risk-i18n";
import { ClimateRiskHub } from "@/components/seo/ClimateRiskHub";

// Localized twin of the /climate-risk HUB. Its intro + FAQ ship natively (VIEW_SEO), so it gets a
// native title, a self-canonical and a reciprocal hreflang cluster for every translated language.
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return localizedViewMetadata({
    view: "climate-risk",
    lang,
    titleFor: (l) => crt(l).hubMetaTitle,
    descFor: (l) => crt(l).hubMetaDesc,
    path: "/climate-risk",
    ogEyebrow: "Climate Risk",
    ogSubtitle: "Heat · drought · rainfall · energy demand",
  });
}

export default async function LocalizedClimateRiskHub({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return <ClimateRiskHub lang={lang} />;
}
