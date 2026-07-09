import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { LocationRedirect } from "@/components/seo/LocationRedirect";

// Localized menu entry (/<lang>/air-quality) → redirects to the air-quality page for the
// user's current city, in the active language. The proxy routes /<seoLang>/air-quality here
// natively (SEO_NATIVE), so without this landing the sidebar's locale-prefixed "Air quality"
// link 404s — this is the /<lang>/ twin of the bare /air-quality index shell. noindex: a
// personal redirect, not a canonical SEO URL (those live at /<lang>/air-quality/<country>/<city>).
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function LocalizedAirQualityIndexPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return <LocationRedirect kind="air-quality" />;
}
