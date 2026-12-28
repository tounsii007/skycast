import type { Metadata } from "next";
import { frViewTitle } from "@/lib/seo/fr-city-copy";
import { daViewTitle } from "@/lib/seo/da-city-copy";
import { nlViewTitle } from "@/lib/seo/nl-city-copy";
import { fiViewTitle } from "@/lib/seo/fi-city-copy";
import { plViewTitle } from "@/lib/seo/pl-city-copy";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { cityDataRobotsLang } from "@/lib/seo/robots";
import { getHeatStressCached } from "@/lib/seo/heatstress-cached";
import { hasHeatStressData } from "@/lib/seo/data-quality";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { HeatStress } from "@/components/seo/HeatStress";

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
  if (!isSeoLang(lang)) return { title: "Heat Stress — not found" };
  const city = await resolveCityAny(slug);
  if (!city) return { title: "Heat Stress — location not found" };
  const country = countryName(city.countryCode);
  const cityLoc = localizedCity(city.name, lang, city.countryCode);
  const countryLoc = localizedCountry(city.countryCode, lang, country);
  // The heading carries the region for same-name places (place-disambiguation.ts); the <title>
  // has to match it, or the SERP row stays as ambiguous as the page used to be.
  const cityTitle = cityLabelWithRegion(cityLoc, city, lang);
    // Et le titre français des communes françaises, pour un défaut MESURÉ : « stress thermique »
  // vaut ZÉRO sur Google Trends France (08.10.2026, douze mois, une seule comparaison :
  // canicule 7,3 · risque incendie 0,0 · météo des feux 0,0 · stress thermique 0,0), et c'était
  // le mot de tête du titre commun. « Thermomètre mouillé » est la traduction mot à mot de
  // wet-bulb. Le mot français de la chose est CANICULE, et il vient avec VIGILANCE, qui est
  // départementale. Voir lib/seo/fr-city-copy (frViewTitle).
  // En de Nederlandse titel. Anders dan in het Frans is `hittestress` hier GEEN leeg woord —
  // het heeft een eigen markt (hittestresskaartnederland.nl, de Nationale Hittestresskaart) en
  // blijft dus leiden. Maar elk van die pagina's paart het met `gevoelstemperatuur`, en dat
  // woord stond met 64 eenheden achter de kap. Zie lib/seo/nl-city-copy.
  const title = frViewTitle("heat", cityTitle, lang, city)
    ?? nlViewTitle("heat", cityTitle, lang, city)
    ?? fiViewTitle("heat", cityTitle, lang, city)
    ?? plViewTitle("heat", cityTitle, lang, city)
    ?? daViewTitle("heat", cityTitle, lang, city)
    ?? ps(lang, "heatstress.metaTitle", { city: cityTitle });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's
  // snippet stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("heat", lang, city, ps(lang, "heatstress.metaDesc", { city: cityLoc, country: countryLoc }));
  const path = cityPath(city).replace("/weather/", "/heat-stress/");
  const canonical = `${SITE_URL}/${lang}${path}`;
  const data = await getHeatStressCached(city.lat, city.lon);
  const robots = cityDataRobotsLang(city, hasHeatStressData(data), lang);
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(pathHreflang(path, SITE_URL), city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website", images: ogCityImage(city.name, country, lang, title, { kind: "heatstress", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, lang, title, { kind: "heatstress", cc: city.countryCode }) },
  };
}

export default async function LocalizedHeatStressPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const city = await resolveCityAny(slug);
  if (!city) notFound();
  return <HeatStress city={city} lang={lang} slug={slug} />;
}
