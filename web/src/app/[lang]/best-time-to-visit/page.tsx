import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { hasHubLocale } from "@/lib/seo/hub-i18n";
import { BestTimeHubView } from "@/components/seo/BestTimeHubView";
import { bestTimeHubMetadata, bestTimeHubLd, bestTimeSeeds } from "@/lib/seo/best-time-hub";

export const revalidate = 86400;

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
