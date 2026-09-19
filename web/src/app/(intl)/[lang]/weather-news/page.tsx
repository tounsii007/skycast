import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang, type PageLang } from "@/lib/seo/i18n-seo";
import { NewsHubView, newsHubMetadata } from "@/components/seo/NewsHubView";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";

// 30 Minuten statt eines Tages: die Seite traegt seit v1.28.10 aktuelle Messwerte, und ein
// ISR-Fenster von 24 Stunden haette gestern Abend neben heutige Ortsnamen gestellt.
export const revalidate = 1800;

export function generateStaticParams(): Array<{ lang: string }> {
  return SEO_LANGS.map((lang) => ({ lang }));
}

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return newsHubMetadata(isSeoLang(lang) ? (lang as PageLang) : "en");
}

export default async function LocalizedWeatherNewsHubPage({ params }: Props) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return <NewsHubView lang={lang as PageLang} />;
}
