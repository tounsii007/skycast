import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang, type PageLang } from "@/lib/seo/i18n-seo";
import { hasSurfSpotLocale } from "@/lib/seo/surfspot-i18n";
import { resolveSurfSpot } from "@/lib/seo/surf-spots";
import { SurfSpotView, surfSpotMetadata } from "@/components/seo/SurfSpotView";

export const revalidate = 1800;

interface Props {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return {};
  return surfSpotMetadata(slug, lang as PageLang);
}

export default async function LocalizedSurfSpotPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  if (!resolveSurfSpot(slug)) notFound();
  // Untranslated language → render the English body but keep the /<lang> URL (it canonicalises to
  // English via surfSpotMetadata), exactly like the beach / summit twins.
  const l: PageLang = hasSurfSpotLocale(lang) ? (lang as PageLang) : "en";
  return <SurfSpotView slug={slug} lang={l} />;
}
