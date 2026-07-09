import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { hasBeachLocale } from "@/lib/seo/beach-i18n";
import { BeachView, beachMetadata } from "@/components/seo/BeachView";

export const revalidate = 1800;

interface Props {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return {};
  return beachMetadata(slug, lang);
}

export default async function LocalizedBeachPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const l = hasBeachLocale(lang) ? lang : "en";
  return <BeachView slug={slug} lang={l} />;
}
