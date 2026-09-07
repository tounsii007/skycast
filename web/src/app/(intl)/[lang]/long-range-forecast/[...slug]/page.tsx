import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang, type PageLang } from "@/lib/seo/i18n-seo";
import { hasLongRangeLocale } from "@/lib/seo/longrange-locales";
import { LongRangeCityView, longRangeMetadata } from "@/components/seo/LongRangeCityView";

export const revalidate = 10800;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// EMPTY ON PURPOSE: `docker build` passes no WEATHERVIO_BACKEND_ORIGIN (a RUNTIME env, not a
// build arg), so the place store is unreachable there and the reads behind `LongRangeCityView` come back
// empty. Prerendering would bake that emptiness in and serve it for the whole window.
export function generateStaticParams() {
  return [];
}

interface Props {
  params: Promise<{ lang: string; slug: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return {};
  return longRangeMetadata(slug, lang as PageLang);
}

export default async function LocalizedLongRangePage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  // Untranslated language → render the English body but keep the /<lang> URL (canonicalises to
  // English via longRangeMetadata), mirroring the history / severe twins.
  const l: PageLang = hasLongRangeLocale(lang) ? (lang as PageLang) : "en";
  return <LongRangeCityView segs={slug} lang={l} />;
}
