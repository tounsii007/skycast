import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { daViewTitle } from "@/lib/seo/da-city-copy";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { cityDataRobotsLang } from "@/lib/seo/robots";
import { getSolarCached } from "@/lib/seo/solar-cached";
import { hasSolarData } from "@/lib/seo/data-quality";
import { SITE_URL } from "@/lib/site";
import { deViewTitle } from "@/lib/seo/de-city-copy";
import { svViewTitle } from "@/lib/seo/sv-city-copy";
import { nlViewTitle } from "@/lib/seo/nl-city-copy";
import { fiViewTitle } from "@/lib/seo/fi-city-copy";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { SolarWeather } from "@/components/seo/SolarWeather";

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
  if (!isSeoLang(lang)) return { title: "Solar forecast — not found" };
  const city = await resolveCityAny(slug);
  if (!city) return { title: "Solar forecast — location not found" };
  const country = countryName(city.countryCode);
  const cityLoc = localizedCity(city.name, lang, city.countryCode);
  const countryLoc = localizedCountry(city.countryCode, lang, country);
  // The heading carries the region for same-name places (place-disambiguation.ts); the <title>
  // has to match it, or the SERP row stays as ambiguous as the page used to be.
  const cityTitle = cityLabelWithRegion(cityLoc, city, lang);
  // „Solarwetter <stadt>" ist die Formel, mit der sich das Feld selbst benennt - siehe
  // de-city-copy (ANSICHT_TITEL.solar). Nur der <title>; der Dataset-Name bleibt.
  // En de Nederlandse titel, waar het LEIDWOORD zelf fout was: "Zonne-energie",
  // "PV-opbrengst" en "instraling" komen in geen enkel Nederlands zoekresultaat voor. Elk
  // resultaat voert `opbrengst zonnepanelen`. Zie lib/seo/nl-city-copy (VIEW_TITELS.solar).
  const title = deViewTitle("solar", cityTitle, lang, city)
    ?? nlViewTitle("solar", cityTitle, lang, city)
    ?? fiViewTitle("solar", cityTitle, lang, city)
    ?? svViewTitle("solar", cityTitle, lang, city)
    ?? daViewTitle("solar", cityTitle, lang, city)
    ?? ps(lang, "solar.metaTitle", { city: cityTitle });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's
  // snippet stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("solar", lang, city, ps(lang, "solar.metaDesc", { city: cityLoc, country: countryLoc }));
  const path = cityPath(city).replace("/weather/", "/solar-weather/");
  const canonical = `${SITE_URL}/${lang}${path}`;
  const solar = await getSolarCached(city.lat, city.lon);
  const robots = cityDataRobotsLang(city, hasSolarData(solar), lang);
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(pathHreflang(path, SITE_URL), city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website", images: ogCityImage(city.name, country, lang, title, { kind: "solar", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, lang, title, { kind: "solar", cc: city.countryCode }) },
  };
}

export default async function LocalizedSolarWeatherPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const city = await resolveCityAny(slug);
  if (!city) notFound();
  return <SolarWeather city={city} lang={lang} slug={slug} />;
}
