import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { LocationRedirect } from "@/components/seo/LocationRedirect";

// Localized menu entry (/<lang>/pollen) → redirects to the pollen page for the user's current
// city, in the active language. The proxy routes /<seoLang>/pollen here natively (SEO_NATIVE),
// so without this landing the sidebar's locale-prefixed "Pollen" link 404s — the /<lang>/ twin
// of the bare /pollen index shell. noindex: a personal redirect, not a canonical SEO URL.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function LocalizedPollenIndexPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return <LocationRedirect kind="pollen" />;
}
