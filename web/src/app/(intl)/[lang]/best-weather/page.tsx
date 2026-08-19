import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { LocationRedirect } from "@/components/seo/LocationRedirect";

// Localized menu entry (/<lang>/best-weather) → redirects to the best-weather ranking for the
// user's current COUNTRY, in the active language. The proxy routes /<seoLang>/best-weather here
// natively (SEO_NATIVE), so without this landing the sidebar's locale-prefixed "Best weather"
// link 404s — the /<lang>/ twin of the bare /best-weather index shell. noindex: a personal
// redirect, not a canonical SEO URL (those live at /<lang>/best-weather/<country>).
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function LocalizedBestWeatherIndexPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return <LocationRedirect kind="best-weather" />;
}
