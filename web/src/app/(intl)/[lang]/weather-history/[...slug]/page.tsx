import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resolveCityLoose } from "@/lib/db/seo";
import { resolveCityServer } from "@/lib/seo/resolve-city-server";
import { isIsoDate } from "@/lib/history-day";
import { isSeoLang, type PageLang } from "@/lib/seo/i18n-seo";
import { hasHistoryLocale } from "@/lib/seo/history-locales";
import { HistoryCityView, historyCityMetadata } from "@/components/seo/HistoryCityView";
import { HistoryDateView, historyDateMetadata } from "@/components/seo/HistoryDateView";

export const revalidate = 3600;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// EMPTY ON PURPOSE: `docker build` passes no WEATHERVIO_BACKEND_ORIGIN (a RUNTIME env, not a
// build arg), so the place store is unreachable there and the reads behind `HistoryCityView` come back
// empty. Prerendering would bake that emptiness in and serve it for the whole window.
export function generateStaticParams() {
  return [];
}

interface Props {
  params: Promise<{ lang: string; slug: string[] }>;
}

function splitDate(slug: string[]): { citySegs: string[]; date: string | null } {
  const last = slug[slug.length - 1];
  return slug.length >= 2 && isIsoDate(last) ? { citySegs: slug.slice(0, -1), date: last } : { citySegs: slug, date: null };
}
async function resolve(segs: string[]) {
  return (await resolveCityLoose(segs))?.city ?? (await resolveCityServer(segs));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return {};
  const { citySegs, date } = splitDate(slug);
  if (date) {
    const city = await resolve(citySegs);
    if (!city) return {};
    return historyDateMetadata(city, date, lang as PageLang);
  }
  return historyCityMetadata(citySegs, lang as PageLang);
}

export default async function LocalizedHistoryPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  // Untranslated language → render the English body but keep the /<lang> URL (canonicalises to
  // English via the metadata), mirroring the climate-city / severe twins.
  const l: PageLang = hasHistoryLocale(lang) ? (lang as PageLang) : "en";
  const { citySegs, date } = splitDate(slug);
  if (date) {
    const city = await resolve(citySegs);
    if (!city) notFound();
    return <HistoryDateView city={city} date={date} lang={l} />;
  }
  return <HistoryCityView citySegs={citySegs} lang={l} />;
}
