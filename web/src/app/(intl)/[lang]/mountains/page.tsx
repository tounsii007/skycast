import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/site";
import { ps, summitLanguages, isSummitTranslated } from "@/lib/seo/i18n-seo-pages";
import { SEO_LANGS, OG_LOCALE, altLocales, isSeoLang } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { MountainsHub } from "@/components/seo/MountainsHub";
import { CollectionHubLive } from "@/components/seo/CollectionHubLive";
import { hubEntries } from "@/lib/seo/collection-hub-entries";

export const revalidate = 1800;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// REAL PARAMS, unlike the homepage: this hub renders from BUNDLED data only — no place-store
// read — so the build-time render (where WEATHERVIO_BACKEND_ORIGIN is unset) IS the runtime one.
// Same call as /<lang>/outdoor-weather and /<lang>/weather-news.
export function generateStaticParams(): Array<{ lang: string }> {
  return SEO_LANGS.map((lang) => ({ lang }));
}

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
  return (
    <>
      <MountainsHub lang={lang} live={<CollectionHubLive vertical="mountain" lang={lang} prefix={`/${lang}`} entries={hubEntries("mountain", lang)} />} />
    </>
  );
}
