import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ActivityRanking, activityMetadata } from "@/components/seo/ActivityRanking";
import { hasActivityLocale } from "@/lib/seo/activity-i18n";

// Localized /<lang>/best-weather-for-hiking — every SEO language has localized copy now
// (hasActivityLocale); EN is served at the un-prefixed /best-weather-for-hiking.
export const revalidate = 3600;

interface Props { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasActivityLocale(lang) || lang === "en") return { title: "Not found" };
  return activityMetadata("hiking", lang);
}

export default async function Page({ params }: Props) {
  const { lang } = await params;
  if (!hasActivityLocale(lang) || lang === "en") notFound();
  return <ActivityRanking activity="hiking" lang={lang} />;
}
