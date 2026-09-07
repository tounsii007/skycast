import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { hasHubLocale } from "@/lib/seo/hub-i18n";
import { BestTimeHubView } from "@/components/seo/BestTimeHubView";
import { bestTimeHubMetadata, bestTimeHubLd, bestTimeSeeds } from "@/lib/seo/best-time-hub";

export const revalidate = 86400;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// EMPTY ON PURPOSE: `docker build` passes no WEATHERVIO_BACKEND_ORIGIN (a RUNTIME env, not a
// build arg), so the place store is unreachable there and the reads behind `best-time-hub` come back
// empty. Prerendering would bake that emptiness in and serve it for the whole window.
export function generateStaticParams() {
  return [];
}

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isSeoLang(lang)) return {};
  return bestTimeHubMetadata(lang);
}

export default async function LocalizedBestTimeHubPage({ params }: Props) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  const seed = hasHubLocale(lang) ? lang : "en";
  const [ld, dests] = await Promise.all([bestTimeHubLd(seed), bestTimeSeeds()]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <BestTimeHubView lang={seed} dests={dests} />
    </>
  );
}
