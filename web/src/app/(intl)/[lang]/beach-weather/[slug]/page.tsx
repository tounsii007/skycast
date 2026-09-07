import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { hasBeachLocale } from "@/lib/seo/beach-i18n";
import { BeachView, beachMetadata } from "@/components/seo/BeachView";

export const revalidate = 1800;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// EMPTY ON PURPOSE: `docker build` passes no WEATHERVIO_BACKEND_ORIGIN (a RUNTIME env, not a
// build arg), so the place store is unreachable there and the reads behind `BeachView` come back
// empty. Prerendering would bake that emptiness in and serve it for the whole window.
export function generateStaticParams() {
  return [];
}

interface Props {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return {};
  return beachMetadata(slug, lang);
}

export default async function LocalizedBeachPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const l = hasBeachLocale(lang) ? lang : "en";
  return <BeachView slug={slug} lang={l} />;
}
