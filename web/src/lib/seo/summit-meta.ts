import type { Metadata } from "next";
import { countryName } from "@/lib/seo/place-format";
import { SITE_URL } from "@/lib/site";
import { ps, summitLanguages, isSummitTranslated } from "@/lib/seo/i18n-seo-pages";
import { OG_LOCALE, altLocales, type PageLang } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { getSummitCached } from "@/lib/seo/summit-cached";
import { hasSummitData } from "@/lib/seo/data-quality";
import { localizedMountainName } from "@/lib/seo/mountains-l10n";
import type { Mountain } from "@/lib/mountains-data";

/**
 * Metadata for a /mountains/<slug> page (and its /<lang>/ twin). English is the canonical
 * surface; an untranslated language canonicalises back to the English URL (self-consolidation)
 * and only authored translations are advertised in hreflang — mirroring the flood/river gate.
 * Robots gate: a summit whose upstream fetch dropped is noindexed rather than thin-indexed.
 */
export async function summitMetadata(mt: Mountain, lang: PageLang): Promise<Metadata> {
  const country = countryName(mt.countryCode);
  const name = localizedMountainName(mt.slug, mt.name, lang);
  const title = ps(lang, "summit.metaTitle", { mountain: name });
  const description = ps(lang, "summit.metaDesc", { mountain: name, country, height: `${mt.summitM} m` });
  const enPath = `/mountains/${mt.slug}`;
  const translated = isSummitTranslated(lang);
  const canonical = translated && lang !== "en" ? `${SITE_URL}/${lang}${enPath}` : `${SITE_URL}${enPath}`;

  const data = await getSummitCached(mt);
  const robots: Metadata["robots"] = hasSummitData(data) ? undefined : { index: false, follow: true };
  const og = ogCityImage(name, country, lang, title, { kind: "summit", cc: mt.countryCode });

  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: summitLanguages(enPath, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang] ?? OG_LOCALE.en, alternateLocale: altLocales(lang), type: "website", images: og },
    twitter: { card: "summary_large_image", title, description, images: og },
  };
}
