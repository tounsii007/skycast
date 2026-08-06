import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { WeatherRecordsHub, weatherRecordsHubMetadata } from "@/components/seo/WeatherRecordsHub";

// Localized twin of /weather-records. The hub is localized with no new strings (nav.records +
// localizedCountry), so every SEO language resolves instead of 404ing from the nav "records" link.
export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isSeoLang(lang)) return {};
  return weatherRecordsHubMetadata(lang);
}

export default async function LocalizedWeatherRecordsHubPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return <WeatherRecordsHub lang={lang} />;
}
