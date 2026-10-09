import type { Metadata } from "next";
import { frViewTitle } from "@/lib/seo/fr-city-copy";
import { daViewTitle } from "@/lib/seo/da-city-copy";
import { nlViewTitle } from "@/lib/seo/nl-city-copy";
import { fiViewTitle } from "@/lib/seo/fi-city-copy";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { cityDataRobotsLang } from "@/lib/seo/robots";
import { getFireCached } from "@/lib/seo/fire-cached";
import { hasFireData } from "@/lib/seo/data-quality";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { FireWeather } from "@/components/seo/FireWeather";

export const revalidate = 1800;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// EMPTY ON PURPOSE: `docker build` passes no WEATHERVIO_BACKEND_ORIGIN (a RUNTIME env, not a
// build arg), so the place store is unreachable there and the reads behind `resolve-city-server` come back
// empty. Prerendering would bake that emptiness in and serve it for the whole window.
export function generateStaticParams() {
  return [];
}

interface Props {
  params: Promise<{ lang: string; slug: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return { title: "Fire weather — not found" };
  const city = await resolveCityAny(slug);
  if (!city) return { title: "Fire weather — location not found" };
  const country = countryName(city.countryCode);
  const cityLoc = localizedCity(city.name, lang, city.countryCode);
  const countryLoc = localizedCountry(city.countryCode, lang, country);
  // The heading carries the region for same-name places (place-disambiguation.ts); the <title>
  // has to match it, or the SERP row stays as ambiguous as the page used to be.
  const cityTitle = cityLabelWithRegion(cityLoc, city, lang);
    // Et le titre français des communes françaises : « météo des feux » est un calque. Mesuré le
  // 08.10.2026 sur « risque incendie marseille », les dix premiers titres disent « risque
  // incendie » et « feux de forêt », aucun ne dit « météo des feux » — et comme pour la
  // canicule, la carte est publiée par DÉPARTEMENT. Voir lib/seo/fr-city-copy (frViewTitle).
  // En de Nederlandse titel: `natuurbrandrisico` is het woord van de Brandweer en stond al
  // vooraan, maar met 63 eenheden sneed de kap de staart eraf. De "risicofase" waar de
  // Nederlandse zoekresultaten om draaien staat er bewust NIET in — die voeren wij niet.
  // Zie lib/seo/nl-city-copy (VIEW_TITELS.fire).
  const title = frViewTitle("fire", cityTitle, lang, city)
    ?? nlViewTitle("fire", cityTitle, lang, city)
    ?? fiViewTitle("fire", cityTitle, lang, city)
    ?? daViewTitle("fire", cityTitle, lang, city)
    ?? ps(lang, "fire.metaTitle", { city: cityTitle });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's
  // snippet stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("fire", lang, city, ps(lang, "fire.metaDesc", { city: cityLoc, country: countryLoc }));
  const path = cityPath(city).replace("/weather/", "/fire-weather/");
  const canonical = `${SITE_URL}/${lang}${path}`;
  const data = await getFireCached(city.lat, city.lon);
  const robots = cityDataRobotsLang(city, hasFireData(data), lang);
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(pathHreflang(path, SITE_URL), city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website", images: ogCityImage(city.name, country, lang, title, { kind: "fire", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, lang, title, { kind: "fire", cc: city.countryCode }) },
  };
}

export default async function LocalizedFireWeatherPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const city = await resolveCityAny(slug);
  if (!city) notFound();
  return <FireWeather city={city} lang={lang} slug={slug} />;
}
