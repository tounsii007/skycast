import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { hasSkiLocale } from "@/lib/seo/ski-i18n";
import { SkiView, skiMetadata } from "@/components/seo/SkiView";

export const revalidate = 3600;

interface Props {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return {};
  return skiMetadata(slug, lang);
}

export default async function LocalizedSkiPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const l = hasSkiLocale(lang) ? lang : "en";
  return <SkiView slug={slug} lang={l} />;
}
