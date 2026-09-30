import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { tstr } from "@/lib/i18n-server";
import { SearchPageContent } from "@/components/seo/SearchPageContent";

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ q?: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return { title: tstr(lang, "search.h1"), robots: { index: false, follow: true } };
}
export default async function Page({ params, searchParams }: Props) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return <SearchPageContent query={((await searchParams).q ?? "").trim()} lang={lang} />;
}
