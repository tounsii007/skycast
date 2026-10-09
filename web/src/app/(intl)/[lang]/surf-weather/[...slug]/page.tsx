import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { daViewTitle } from "@/lib/seo/da-city-copy";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { cityDataRobotsLang } from "@/lib/seo/robots";
import { getSurfCached } from "@/lib/seo/surf-cached";
import { hasSurfData } from "@/lib/seo/data-quality";
import { SITE_URL } from "@/lib/site";
import { frCityCopy, frViewTitle } from "@/lib/seo/fr-city-copy";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { nlViewTitle } from "@/lib/seo/nl-city-copy";
import { fiViewTitle } from "@/lib/seo/fi-city-copy";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { SurfWeather } from "@/components/seo/SurfWeather";
import { esCityCopy } from "@/lib/seo/es-city-copy";
import { composeMetaDesc } from "@/lib/seo/meta-description";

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
  if (!isSeoLang(lang)) return { title: "Surf Weather — not found" };
  const city = await resolveCityAny(slug);
  if (!city) return { title: "Surf Weather — location not found" };
  const country = countryName(city.countryCode);
  const cityLoc = localizedCity(city.name, lang, city.countryCode);
  const countryLoc = localizedCountry(city.countryCode, lang, country);
  // The heading carries the region for same-name places (place-disambiguation.ts); the <title>
  // has to match it, or the SERP row stays as ambiguous as the page used to be.
  const cityTitle = cityLabelWithRegion(cityLoc, city, lang);
  // De Nederlandse titel, de zwaarst afgesneden van alle: 74 eenheden tegen een budget van
  // 49, zodat de SERP alleen "Surfcondities in {stad}" overhield. En dat leidwoord is er
  // geen: de Nederlandse leiders voeren `golfvoorspelling` (nl.surf-forecast.com) en "Wind,
  // golven, weer & getijde voorspelling" (Windfinder). Zie lib/seo/nl-city-copy.
  // Et le français, mesuré le 09.10.2026 : le mot de tête est « surf report », et le titre
  // commun faisait 78 unités contre 49 de budget — la SERP n'en gardait que « Conditions de
  // surf à {city} ». Voir lib/seo/fr-city-copy (frViewTitle).
  const title = frViewTitle("surf", cityTitle, lang, city)
    ?? nlViewTitle("surf", cityTitle, lang, city)
    ?? fiViewTitle("surf", cityTitle, lang, city)
    ?? daViewTitle("surf", cityTitle, lang, city)
    ?? ps(lang, "surf.metaTitle", { city: cityTitle });
  // Esta vista no pasaba por ningún compositor de lead: su descripción era la plantilla cruda,
  // la misma frase en las 1.344 páginas de surf del sitio. Donde el municipio español tiene
  // ficha, lidera ahora su propio párrafo — el mismo que el cuerpo pone, así que lo que el
  // buscador lee en la SERP está en la página. Véase lib/seo/es-city-copy.
  const description = composeMetaDesc(
    frCityCopy("surf", lang, city) ?? esCityCopy("surf", lang, city),
    ps(lang, "surf.metaDesc", { city: cityLoc, country: countryLoc }),
  );
  const path = cityPath(city).replace("/weather/", "/surf-weather/");
  const canonical = `${SITE_URL}/${lang}${path}`;
  const data = await getSurfCached(city.lat, city.lon);
  const robots = cityDataRobotsLang(city, hasSurfData(data), lang);
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(pathHreflang(path, SITE_URL), city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website", images: ogCityImage(city.name, country, lang, title, { kind: "surf", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, lang, title, { kind: "surf", cc: city.countryCode }) },
  };
}

export default async function LocalizedSurfWeatherPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const city = await resolveCityAny(slug);
  if (!city) notFound();
  return <SurfWeather city={city} lang={lang} slug={slug} />;
}
