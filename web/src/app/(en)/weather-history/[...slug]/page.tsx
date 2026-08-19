import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { resolveCityLoose, topCityParams } from "@/lib/db/seo";
import { resolveCityServer } from "@/lib/seo/resolve-city-server";
import { isIsoDate } from "@/lib/history-day";
import { HistoryCityView, historyCityMetadata } from "@/components/seo/HistoryCityView";
import { HistoryDateView, historyDateMetadata } from "@/components/seo/HistoryDateView";

export const revalidate = 3600;

interface Props {
  params: Promise<{ slug: string[] }>;
}

export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return await topCityParams(24);
}

/** Split a trailing ISO date off the slug: /weather-history/<city…>/<YYYY-MM-DD>. */
function splitDate(slug: string[]): { citySegs: string[]; date: string | null } {
  const last = slug[slug.length - 1];
  return slug.length >= 2 && isIsoDate(last) ? { citySegs: slug.slice(0, -1), date: last } : { citySegs: slug, date: null };
}

async function resolve(segs: string[]) {
  return (await resolveCityLoose(segs))?.city ?? (await resolveCityServer(segs));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { citySegs, date } = splitDate(slug);
  if (date) {
    const city = await resolve(citySegs);
    if (!city) return { title: "Weather history — location not found" };
    return historyDateMetadata(city, date, "en");
  }
  return historyCityMetadata(citySegs, "en");
}

export default async function HistoryPage({ params }: Props) {
  const { slug } = await params;
  const { citySegs, date } = splitDate(slug);
  if (date) {
    const city = await resolve(citySegs);
    if (!city) notFound();
    return <HistoryDateView city={city} date={date} lang="en" />;
  }
  return <HistoryCityView citySegs={citySegs} lang="en" />;
}
