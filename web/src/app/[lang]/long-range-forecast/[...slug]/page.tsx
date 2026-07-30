import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang, type PageLang } from "@/lib/seo/i18n-seo";
import { hasLongRangeLocale } from "@/lib/seo/longrange-locales";
import { LongRangeCityView, longRangeMetadata } from "@/components/seo/LongRangeCityView";

export const revalidate = 10800;

interface Props {
  params: Promise<{ lang: string; slug: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return {};
  return longRangeMetadata(slug, lang as PageLang);
}

export default async function LocalizedLongRangePage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  // Untranslated language → render the English body but keep the /<lang> URL (canonicalises to
  // English via longRangeMetadata), mirroring the history / severe twins.
  const l: PageLang = hasLongRangeLocale(lang) ? (lang as PageLang) : "en";
  return <LongRangeCityView segs={slug} lang={l} />;
}
