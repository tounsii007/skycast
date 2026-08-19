import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { legalHubMetadata } from "@/lib/seo/legal-hub";
import { ImprintView } from "@/components/legal/LegalViews";
import { LegalLinks } from "@/components/seo/LegalLinks";

// Localized twin of /imprint. Single page (no sub-routes), so it safely gets a native title, a
// self-canonical and a reciprocal hreflang cluster. Title + description come from strings that
// already ship in all 33 languages (legal-hub); the ImprintView body is client-localized.
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isSeoLang(lang)) return {};
  return legalHubMetadata("imprint", lang);
}

export default async function LocalizedImprintViewPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return (
    <div className="space-y-5 pb-6">
      <ImprintView />
      <LegalLinks current="imprint" lang={lang} />
    </div>
  );
}
