import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang, type PageLang } from "@/lib/seo/i18n-seo";
import { NewsHubView, newsHubMetadata } from "@/components/seo/NewsHubView";
import { SEO_LANGS } from "@/lib/seo/i18n-seo";

export const revalidate = 86400;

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
