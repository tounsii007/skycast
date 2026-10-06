import type { Metadata } from "next";
import { composeMetaDesc } from "@/lib/seo/meta-description";
import { deVerticalLead, deViewTitle } from "@/lib/seo/de-city-copy";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { cityDataRobotsLang } from "@/lib/seo/robots";
import { hasPollenData, isPollenCoverage } from "@/lib/pollen-region";
import { getAirExtCached } from "@/lib/seo/air-cached";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, isSeoLang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { localizedCity, localizedCountry } from "@/lib/place-i18n";
import { Pollen } from "@/components/seo/Pollen";

export const revalidate = 1800;

// ISR switch. Behind the [lang] segment a route WITHOUT this export renders ON REQUEST:
// the `revalidate` above is then decoration, nothing reaches the ISR cache, and the streamed
// render leaves the SSR body in a `<div hidden>` at the end of the document. Full note and
// measurement: app/(intl)/[lang]/page.tsx.
// EMPTY ON PURPOSE: `docker build` passes no WEATHERVIO_BACKEND_ORIGIN (a RUNTIME env, not a
// build arg), so the place store is unreachable there and the reads behind `air-cached` come back
// empty. Prerendering would bake that emptiness in and serve it for the whole window.
export function generateStaticParams() {
  return [];
}

interface Props {
  params: Promise<{ lang: string; slug: string[] }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) return { title: "Pollen — not found" };
  const city = await resolveCityAny(slug);
  if (!city) return { title: "Pollen forecast — location not found" };
  const country = countryName(city.countryCode);
  const cityLoc = localizedCity(city.name, lang, city.countryCode);
  const countryLoc = localizedCountry(city.countryCode, lang, country);
  // The heading carries the region for same-name places (place-disambiguation.ts); the <title>
  // has to match it, or the SERP row stays as ambiguous as the page used to be.
  const cityTitle = cityLabelWithRegion(cityLoc, city, lang);
  // „Pollenflug <stadt> heute" ist die gemessene Suchformel - „heute" ist die haeufigste
  // Fortsetzung. Siehe de-city-copy (ANSICHT_TITEL.pollen).
  const title = deViewTitle("pollen", cityTitle, lang, city) ?? ps(lang, "pollen.metaTitle", { city: cityTitle });
  // Deutsche Orte auf der deutschen Fassung fuehren ihren eigenen Absatz als Lead; sonst steht
  // hier fuer jede Stadt dieselbe Vorlage. Siehe lib/seo/de-city-copy (deVerticalLead).
  const description = composeMetaDesc(deVerticalLead("pollen", lang, city), ps(lang, "pollen.metaDesc", { city: cityLoc, country: countryLoc }));
  const path = cityPath(city).replace("/weather/", "/pollen/");
  const canonical = `${SITE_URL}/${lang}${path}`;
  const covered = isPollenCoverage(city.lat, city.lon);
  const ext = covered ? await getAirExtCached(city.lat, city.lon) : null;
  const robots = cityDataRobotsLang(city, covered && hasPollenData(ext), lang);
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(pathHreflang(path, SITE_URL), city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[lang], alternateLocale: altLocales(lang), type: "website", images: ogCityImage(city.name, country, lang, title, { kind: "pollen", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, lang, title, { kind: "pollen", cc: city.countryCode }) },
  };
}

export default async function LocalizedPollenPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isSeoLang(lang)) notFound();
  const city = await resolveCityAny(slug);
  if (!city) notFound();
  return <Pollen city={city} lang={lang} slug={slug} />;
}
