import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang, type PageLang } from "@/lib/seo/i18n-seo";
import { AirportCountryView, airportCountryMetadata, airportCountryFromSlug } from "@/components/seo/AirportHubView";

export const revalidate = 86400;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// EMPTY ON PURPOSE: this page reads only BUNDLED data, so a build-time render would be
// correct — but its parameter space is lang x `[country]`, and prerendering that is
// not worth it when ISR fills each URL on first request and caches it from then on.
export function generateStaticParams() {
  return [];
}

interface Props {
  params: Promise<{ lang: string; country: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, country } = await params;
  const cc = airportCountryFromSlug(country);
  if (!isSeoLang(lang) || !cc) return {};
  return airportCountryMetadata(lang as PageLang, cc);
}

export default async function LocalizedAirportCountryPage({ params }: Props) {
  const { lang, country } = await params;
  const cc = airportCountryFromSlug(country);
  if (!isSeoLang(lang) || !cc) notFound();
  return <AirportCountryView lang={lang as PageLang} cc={cc} />;
}
