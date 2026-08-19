import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang, type PageLang } from "@/lib/seo/i18n-seo";
import { hasClimateCityLocale } from "@/lib/seo/climate-city-i18n";
import { ClimateCityView, climateCityMetadata } from "@/components/seo/ClimateCityView";

export const revalidate = 86400;

interface Props {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return {};
  return climateCityMetadata(slug, lang as PageLang);
}

export default async function LocalizedClimateCityPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  // Untranslated language → render the English body but keep the /<lang> URL (it canonicalises to
  // English via climateCityMetadata), exactly like the beach / summit / surf-spot twins.
  const l: PageLang = hasClimateCityLocale(lang) ? (lang as PageLang) : "en";
  return <ClimateCityView slug={slug} lang={l} />;
}
