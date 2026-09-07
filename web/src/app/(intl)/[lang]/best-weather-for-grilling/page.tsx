import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ActivityRanking, activityMetadata } from "@/components/seo/ActivityRanking";
import { hasActivityLocale } from "@/lib/seo/activity-i18n";

// Localized /<lang>/best-weather-for-grilling — every SEO language has localized copy now
// (hasActivityLocale); EN is served at the un-prefixed /best-weather-for-grilling.
export const revalidate = 3600;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// EMPTY ON PURPOSE: `docker build` passes no WEATHERVIO_BACKEND_ORIGIN (a RUNTIME env, not a
// build arg), so the place store is unreachable there and the reads behind `ActivityRanking` come back
// empty. Prerendering would bake that emptiness in and serve it for the whole window.
export function generateStaticParams() {
  return [];
}

interface Props { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!hasActivityLocale(lang) || lang === "en") return { title: "Not found" };
  return activityMetadata("grilling", lang);
}

export default async function Page({ params }: Props) {
  const { lang } = await params;
  if (!hasActivityLocale(lang) || lang === "en") notFound();
  return <ActivityRanking activity="grilling" lang={lang} />;
}
