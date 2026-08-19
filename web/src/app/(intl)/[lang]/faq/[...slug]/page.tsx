import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang, type PageLang } from "@/lib/seo/i18n-seo";
import { hasFaqCityLocale } from "@/lib/seo/faq-city-locales";
import { FaqCityView, faqCityMetadata } from "@/components/seo/FaqCityView";

export const revalidate = 1800;

interface Props {
  params: Promise<{ lang: string; slug: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return {};
  return faqCityMetadata(slug, lang as PageLang);
}

export default async function LocalizedFaqPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const l: PageLang = hasFaqCityLocale(lang) ? (lang as PageLang) : "en";
  return <FaqCityView slug={slug} lang={l} />;
}
