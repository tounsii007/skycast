import type { Metadata } from "next";
import { deViewTitle } from "@/lib/seo/de-city-copy";
import { daViewTitle } from "@/lib/seo/da-city-copy";
import { alpineViewTitle } from "@/lib/seo/alpine-city-copy";
import { nlViewTitle } from "@/lib/seo/nl-city-copy";
import { fiViewTitle } from "@/lib/seo/fi-city-copy";
import { plViewTitle } from "@/lib/seo/pl-city-copy";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { cityDataRobotsLang } from "@/lib/seo/robots";
import { getUvCached } from "@/lib/seo/uv-cached";
import { hasUvData } from "@/lib/seo/data-quality";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { UvIndex } from "@/components/seo/UvIndex";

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
  if (!isSeoLang(lang)) return { title: "UV index — not found" };
  const city = await resolveCityAny(slug);
  if (!city) return { title: "UV index — location not found" };
  const country = countryName(city.countryCode);
  const cityLoc = localizedCity(city.name, lang, city.countryCode);
  const countryLoc = localizedCountry(city.countryCode, lang, country);
  // The heading carries the region for same-name places (place-disambiguation.ts); the <title>
  // has to match it, or the SERP row stays as ambiguous as the page used to be.
  const cityTitle = cityLabelWithRegion(cityLoc, city, lang);
  // Wie beim Regenradar: die gemeinsame deutsche Vorlage liegt mit 50 Einheiten knapp ueber
  // dem Deckel und verliert "& 7-Tage-Vorhersage" - den Teil, nach dem gesucht wird.
  // En de Nederlandse titel: het leidwoord klopte al — `uv index` verslaat `zonkracht` 5:1 —
  // maar met 62 eenheden sneed de kap "zonbescherming en 7-daagse verwachting" eraf, en
  // precies daar stond het zoekwoord. Zie lib/seo/nl-city-copy (VIEW_TITELS.uv).
  //
  // De Zwitserse en de Nederlandse laag sluiten elkaar uit (CH tegen NL), dus de volgorde
  // tussen die twee doet niets; zij staan in de orde waarin zij geland zijn.
  const title = alpineViewTitle("uv", cityTitle, lang, city)
    ?? deViewTitle("uv", cityTitle, lang, city)
    ?? nlViewTitle("uv", cityTitle, lang, city)
    ?? fiViewTitle("uv", cityTitle, lang, city)
    ?? plViewTitle("uv", cityTitle, lang, city)
    ?? daViewTitle("uv", cityTitle, lang, city)
    ?? ps(lang, "uv.metaTitle", { city: cityTitle });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's
  // snippet stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("uv", lang, city, ps(lang, "uv.metaDesc", { city: cityLoc, country: countryLoc }));
  const path = cityPath(city).replace("/weather/", "/uv-index/");
  const canonical = `${SITE_URL}/${lang}${path}`;
  const data = await getUvCached(city.lat, city.lon);
  const robots = cityDataRobotsLang(city, hasUvData(data), lang);
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(pathHreflang(path, SITE_URL), city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website", images: ogCityImage(city.name, country, lang, title, { kind: "uv", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, lang, title, { kind: "uv", cc: city.countryCode }) },
  };
}

export default async function LocalizedUvIndexPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const city = await resolveCityAny(slug);
  if (!city) notFound();
  return <UvIndex city={city} lang={lang} slug={slug} />;
}
