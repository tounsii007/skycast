import type { Metadata } from "next";
import { countryName } from "@/lib/seo/place-format";
import { SITE_URL } from "@/lib/site";
import { ps, summitLanguages, isSummitTranslated } from "@/lib/seo/i18n-seo-pages";
import { OG_LOCALE, altLocales, BCP47, type PageLang } from "@/lib/seo/i18n-seo";
import { latinNumber } from "@/lib/seo/latin-number";
import { ogCityImage } from "@/lib/seo/og-url";
import { getSummitCached } from "@/lib/seo/summit-cached";
import { hasSummitData } from "@/lib/seo/data-quality";
import { localizedMountainName } from "@/lib/seo/mountains-l10n";
import { localizedCountry } from "@/lib/place-i18n";
import { summitContext } from "@/lib/seo/summit-context";
import { mountainDescOverride } from "@/lib/seo/mountain-desc-overrides";
import { composeMetaDesc } from "@/lib/seo/meta-description";
import type { Mountain } from "@/lib/mountains-data";

/**
 * Metadata for a /mountains/<slug> page (and its /<lang>/ twin). English is the canonical
 * surface; an untranslated language canonicalises back to the English URL (self-consolidation)
 * and only authored translations are advertised in hreflang — mirroring the flood/river gate.
 * Robots gate: a summit whose upstream fetch dropped is noindexed rather than thin-indexed.
 */
export async function summitMetadata(mt: Mountain, lang: PageLang): Promise<Metadata> {
  // The peak's name was already localized here; the country was not, so a German summit page
  // described itself as "… , France" — an English country inside a German sentence, on the one
  // field that IS the search result. Same rule the city routes follow (place-i18n).
  const country = localizedCountry(mt.countryCode, lang, countryName(mt.countryCode));
  const name = localizedMountainName(mt.slug, mt.name, lang);
  const title = ps(lang, "summit.metaTitle", { mountain: name });
  // The template alone is one sentence shared by every summit in the vertical, with the name,
  // height and country swapped. Same precedence as the body: the hand-written lead where one
  // exists (120 peaks), otherwise the generated relief/daylight paragraph — which is derived
  // from this peak's own record, so all 1,550 get a per-place opening rather than 120 of them.
  // Die Hoehe mit DEMSELBEN Formatierer wie der Vorspann darunter — `latinNumber` gruppiert,
  // `${mt.summitM}` nicht. Gemessen am 04.10.2026 stand in der deutschen Meta-Description
  // beides in EINEM Satz: "Mont Blanc gipfelt auf 4.806 m, 3.771 m ueber dem Talgrund … —
  // Gipfelwetter fuer Mont Blanc (4806 m), Frankreich". Der Vorspann kommt aus
  // summit-context.ts (latinNumber), die Vorlage dahinter hatte die rohe Zahl. Das ist das
  // EINE Feld, das als Suchergebnis erscheint.
  const baseDesc = ps(lang, "summit.metaDesc", { mountain: name, country, height: `${latinNumber(BCP47[lang] ?? "en", mt.summitM, 0)} m` });
  const lead = mountainDescOverride(mt.slug, lang, name) ?? summitContext(lang, mt, name, country);
  const description = composeMetaDesc(lead, baseDesc);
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
