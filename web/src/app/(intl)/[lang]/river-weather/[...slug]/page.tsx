import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { resolveRiverPlace, localizedRiverName } from "@/lib/seo/flood-rivers";
import { cityDataRobotsLang } from "@/lib/seo/robots";
import { getFloodCached } from "@/lib/seo/air-cached";
import { hasFloodData } from "@/lib/seo/data-quality";
import { SITE_URL } from "@/lib/site";
import { ps, isFloodTranslated } from "@/lib/seo/i18n-seo-pages";
import { isSeoLang, OG_LOCALE, altLocales, type PageLang } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { RiverFlood } from "@/components/seo/RiverFlood";

export const revalidate = 21600;

interface Props {
  params: Promise<{ lang: string; slug: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return { title: "River weather — not found" };
  const riverCity = resolveRiverPlace(slug);
  const city = riverCity ?? (await resolveCityAny(slug));
  if (!city) return { title: "River weather — location not found" };
  const country = countryName(city.countryCode);
  const cityLoc = localizedCity(city.name, lang);
  const countryLoc = localizedCountry(city.countryCode, lang, country);
  // Same-name places carry their region in the <title> here too — the river branch does not,
  // because a river's name is not ambiguous in the way a town's is.
  const title = riverCity ? ps(lang, "river.metaTitleRiver", { river: localizedRiverName(riverCity.slug ?? "", lang) }) : ps(lang, "river.metaTitle", { city: cityLabelWithRegion(cityLoc, city, lang) });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's
  // snippet stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("flood", lang, city, ps(lang, "river.metaDesc", { city: cityLoc, country: countryLoc }));
  // Cross-canonical to the flood-risk Fluss-Seite (same GloFAS data): translated languages point
  // to their flood-risk /<lang> twin, untranslated ones to the English flood-risk URL. river-weather
  // never enters the index on its own — all signals consolidate onto flood-risk. No hreflang here.
  // Built the same way flood-risk builds its own canonical — see the (en) twin.
  const floodPath = riverCity
    ? `/flood-risk/${slug.join("/")}`
    : cityPath(city).replace("/weather/", "/flood-risk/");
  const translated = isFloodTranslated(lang);
  const canonical = translated ? `${SITE_URL}/${lang}${floodPath}` : `${SITE_URL}${floodPath}`;
  const data = await getFloodCached(city.lat, city.lon);
  const robots = cityDataRobotsLang(city, hasFloodData(data), lang);
  return {
    robots,
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang as PageLang], alternateLocale: altLocales(lang as PageLang), type: "website", images: ogCityImage(city.name, country, lang as PageLang, title, { kind: "river", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, lang as PageLang, title, { kind: "river", cc: city.countryCode }) },
  };
}

export default async function LocalizedRiverWeatherPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const riverCity = resolveRiverPlace(slug);
  const city = riverCity ?? (await resolveCityAny(slug));
  if (!city) notFound();
  return <RiverFlood city={city} lang={lang as PageLang} slug={slug} variant="river" river={!!riverCity} />;
}
