import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ActivityRanking, activityMetadata } from "@/components/seo/ActivityRanking";

// Localized /<lang>/best-weather-for-hiking — only ar/fa have localized copy, so any
// other language 404s (the EN ranking lives at the un-prefixed /best-weather-for-hiking).
export const revalidate = 3600;

interface Props { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (lang !== "ar" && lang !== "fa") return { title: "Not found" };
  return activityMetadata("hiking", lang);
}

export default async function Page({ params }: Props) {
  const { lang } = await params;
  if (lang !== "ar" && lang !== "fa") notFound();
  return <ActivityRanking activity="hiking" lang={lang} />;
}
