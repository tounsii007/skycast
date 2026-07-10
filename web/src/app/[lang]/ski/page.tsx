import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { hasHubLocale } from "@/lib/seo/hub-i18n";
import { SkiHubView, skiHubMetadata } from "@/components/seo/SkiHubView";

export const revalidate = 86400;

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isSeoLang(lang)) return {};
  return skiHubMetadata(lang);
}

export default async function LocalizedSkiHubPage({ params }: Props) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return <SkiHubView lang={hasHubLocale(lang) ? lang : "en"} />;
}
