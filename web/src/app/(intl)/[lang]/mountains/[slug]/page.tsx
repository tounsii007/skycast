import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { resolveMountain } from "@/lib/seo/mountains";
import { summitMetadata } from "@/lib/seo/summit-meta";
import { MountainPage } from "@/components/seo/MountainPage";

export const revalidate = 1800;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// EMPTY ON PURPOSE: this page reads only BUNDLED data, so a build-time render would be
// correct — but its parameter space is lang x `[slug]`, and prerendering that is
// not worth it when ISR fills each URL on first request and caches it from then on.
export function generateStaticParams() {
  return [];
}

interface Props {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return { title: "Mountain weather — not found" };
  const mt = resolveMountain(slug);
  if (!mt) return { title: "Mountain weather — summit not found" };
  return summitMetadata(mt, lang);
}

export default async function LocalizedSummitPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const mt = resolveMountain(slug);
  if (!mt) notFound();
  return <MountainPage mountain={mt} lang={lang} />;
}
