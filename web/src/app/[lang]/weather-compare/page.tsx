import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { hasHubLocale } from "@/lib/seo/hub-i18n";
import { compareHubMetadata, compareHubLd } from "@/lib/seo/compare-hub";
import { CompareHubView } from "@/components/seo/CompareHubView";

export const revalidate = 86400;

// Localized twin of the /weather-compare HUB (bare route only — hub-only native). The cmp.* hub
// strings ship in all 33 languages. The /weather-compare/<pair> detail pages stay EN-consolidated.
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isSeoLang(lang)) return {};
  return compareHubMetadata(lang);
}

export default async function LocalizedCompareHubPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  const seed = hasHubLocale(lang) ? lang : "en";
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: compareHubLd(seed) }} />
      <CompareHubView lang={seed} />
    </>
  );
}
