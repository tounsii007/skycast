import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isSeoLang } from "@/lib/seo/i18n-seo";
import { legalHubMetadata } from "@/lib/seo/legal-hub";
import { AboutView } from "@/components/seo/AboutView";
import { AboutExtra } from "@/components/seo/AboutExtra";
import { LegalLinks } from "@/components/seo/LegalLinks";

// Localized twin of /about. Single page (no sub-routes), so it safely gets a native title, a
// self-canonical and a reciprocal hreflang cluster. Title + description come from strings that
// already ship in all 33 languages (legal-hub); the AboutView body is client-localized.
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isSeoLang(lang)) return {};
  return legalHubMetadata("about", lang);
}

export default async function LocalizedAboutViewPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return (
    <div className="space-y-5 pb-6">
      <AboutView />
      <AboutExtra lang={lang} />
      <LegalLinks current="about" lang={lang} />
    </div>
  );
}
