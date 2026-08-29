import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { resolveRiverPlace, localizedRiverName } from "@/lib/seo/flood-rivers";
import { cityDataRobotsLang } from "@/lib/seo/robots";
import { getFloodCached } from "@/lib/seo/air-cached";
import { hasFloodData } from "@/lib/seo/data-quality";
import { SITE_URL } from "@/lib/site";
import { ps, floodLanguages, isFloodTranslated } from "@/lib/seo/i18n-seo-pages";
import { isSeoLang, OG_LOCALE, altLocales, type PageLang } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { RiverFlood } from "@/components/seo/RiverFlood";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";

export const revalidate = 21600;

interface Props {
  params: Promise<{ lang: string; slug: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return { title: "Flood risk — not found" };
  const riverCity = resolveRiverPlace(slug);
  const city = riverCity ?? (await resolveCityAny(slug));
  if (!city) return { title: "Flood risk — location not found" };
  const country = countryName(city.countryCode);
  const cityLoc = localizedCity(city.name, lang);
  const countryLoc = localizedCountry(city.countryCode, lang, country);
  // Same-name places carry their region in the <title> here too — the river branch does not,
  // because a river's name is not ambiguous in the way a town's is.
  const title = riverCity ? ps(lang, "flood.metaTitleRiver", { river: localizedRiverName(riverCity.slug ?? "", lang) }) : ps(lang, "flood.metaTitle", { city: cityLabelWithRegion(cityLoc, city, lang) });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's
  // snippet stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("flood", lang, city, ps(lang, "flood.metaDesc", { city: cityLoc, country: countryLoc }));
  // Resolved place for a city, curated pair for a river — see the (en) twin for why the river
  // branch must NOT go through cityPath. `path` also feeds floodLanguages(), so this decides the
  // hreflang cluster as well as the canonical.
  const path = riverCity
    ? `/flood-risk/${slug.join("/")}`
    : cityPath(city).replace("/weather/", "/flood-risk/");
  const enUrl = `${SITE_URL}${path}`;
  // Untranslated languages render the English hydrology copy → canonicalise to the English URL so
  // near-duplicate pages never enter the index. Translated languages self-canonicalise.
  const translated = isFloodTranslated(lang);
  const canonical = translated ? `${SITE_URL}/${lang}${path}` : enUrl;
  const data = await getFloodCached(city.lat, city.lon);
  const robots = cityDataRobotsLang(city, hasFloodData(data), lang);
  return {
    robots,
    title,
    description,
    alternates: !robots && translated ? { canonical, languages: cityHreflang(floodLanguages(path, SITE_URL), city) } : { canonical },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang as PageLang], alternateLocale: altLocales(lang as PageLang), type: "website", images: ogCityImage(city.name, country, lang as PageLang, title, { kind: "flood", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, lang as PageLang, title, { kind: "flood", cc: city.countryCode }) },
  };
}

export default async function LocalizedFloodRiskPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const riverCity = resolveRiverPlace(slug);
  const city = riverCity ?? (await resolveCityAny(slug));
  if (!city) notFound();
  return <RiverFlood city={city} lang={lang as PageLang} slug={slug} variant="flood" river={!!riverCity} />;
}
