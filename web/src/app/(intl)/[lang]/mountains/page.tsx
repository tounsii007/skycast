import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { ps, summitLanguages, isSummitTranslated } from "@/lib/seo/i18n-seo-pages";
import { OG_LOCALE, altLocales, isSeoLang } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { MountainsHub } from "@/components/seo/MountainsHub";

export const revalidate = 86400;

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isSeoLang(lang)) return { title: "Mountains — not found" };
  const title = ps(lang, "summit.hubMetaTitle");
  const description = ps(lang, "summit.hubMetaDesc");
  const path = "/mountains";
  // Untranslated languages consolidate to the English hub URL.
  const canonical = isSummitTranslated(lang) ? `${SITE_URL}/${lang}${path}` : `${SITE_URL}${path}`;
  const og = ogCityImage("Mountains", "Weathervio", lang, title, { kind: "summit" });
  return {
    title,
    description,
    alternates: { canonical, languages: summitLanguages(path, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang] ?? OG_LOCALE.en, alternateLocale: altLocales(lang), type: "website", images: og },
    twitter: { card: "summary_large_image", title, description, images: og },
  };
}

export default async function LocalizedMountainsHubPage({ params }: Props) {
  const { lang } = await params;
  if (!isSeoLang(lang)) notFound();
  return <MountainsHub lang={lang} />;
}
