import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { resolveMountain } from "@/lib/seo/mountains";
import { summitMetadata } from "@/lib/seo/summit-meta";
import { MountainPage } from "@/components/seo/MountainPage";

export const revalidate = 1800;

interface Props {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return { title: "Mountain weather — not found" };
  const mt = resolveMountain(slug);
  if (!mt) return { title: "Mountain weather — summit not found" };
  return summitMetadata(mt, lang);
}

export default async function LocalizedSummitPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const mt = resolveMountain(slug);
  if (!mt) notFound();
  return <MountainPage mountain={mt} lang={lang} />;
}
