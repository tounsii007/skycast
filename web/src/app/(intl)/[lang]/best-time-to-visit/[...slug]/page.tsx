import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { hasBestTimeLocale } from "@/lib/seo/best-time-i18n";
import { BestTimeView, bestTimeMetadata } from "@/components/seo/BestTimeView";

export const revalidate = 86400;

interface Props {
  params: Promise<{ lang: string; slug: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return {};
  return bestTimeMetadata(slug, lang);
}

export default async function LocalizedBestTimeToVisitPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  // Languages without a translated table fall back to EN copy, but still render under
  // the /<lang>/ URL so the hreflang set stays complete as translations land.
  const l = hasBestTimeLocale(lang) ? lang : "en";
  return <BestTimeView segments={slug} lang={l} />;
}
