import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang, type PageLang } from "@/lib/seo/i18n-seo";
import { SurfSpotsHubView, surfSpotsHubMetadata } from "@/components/seo/SurfSpotsHubView";

export const revalidate = 86400;

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isSeoLang(lang)) return {};
  return surfSpotsHubMetadata(lang as PageLang);
}

export default async function LocalizedSurfSpotsHubPage({ params }: Props) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return <SurfSpotsHubView lang={lang as PageLang} />;
}
