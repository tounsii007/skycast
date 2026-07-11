import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { hasHubLocale } from "@/lib/seo/hub-i18n";
import { BeachHubView } from "@/components/seo/BeachHubView";
import { beachHubMetadata, beachHubLd, beachSeeds } from "@/lib/seo/beach-hub";

export const revalidate = 86400;

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isSeoLang(lang)) return {};
  return beachHubMetadata(lang);
}

export default async function LocalizedBeachHubPage({ params }: Props) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  // Untranslated hub chrome → EN copy (canonical already points to EN); the beach
  // NAMES stay localized via localizedCity regardless.
  const seed = hasHubLocale(lang) ? lang : "en";
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: beachHubLd(seed) }} />
      <BeachHubView lang={seed} places={beachSeeds()} />
    </>
  );
}
