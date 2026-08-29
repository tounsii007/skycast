import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { topCityParams } from "@/lib/db/seo";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { microNicheRobots } from "@/lib/seo/robots";
import { getAirHistoryCached } from "@/lib/seo/air-cached";
import { hasAirHistoryData } from "@/lib/seo/data-quality";
import { SITE_URL } from "@/lib/site";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { aht, airHistoryLanguages } from "@/lib/seo/air-history-i18n";
import { OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { AirQualityHistory } from "@/components/seo/AirQualityHistory";

// Historical air-quality analysis is derived from a static multi-year reanalysis, so it can be
// cached far longer than the live AQI page (updated at most daily). Weekly ISR.
export const revalidate = 604800;

interface Props {
  params: Promise<{ slug: string[] }>;
}

export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  // The multi-year fetch is heavy; prerender only a small seed set at build, long tail on-demand.
  if (SKIP_DETAIL_PRERENDER) return [];
  return await topCityParams(8);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const city = await resolveCityAny(slug);
  if (!city) return { title: "Air quality history — location not found" };
  const country = countryName(city.countryCode);
  // Same-name places carry their region in the <title> here too — the river branch does not,
  // because a river's name is not ambiguous in the way a town's is.
  const title = aht("en", "metaTitle", { city: cityLabelWithRegion(city.name, city, "en") });
  const description = aht("en", "metaDesc", { city: city.name, country });
  // From the RESOLVED place, never from the requested slug — every other vertical does it this way
  // (uv-index, fire-weather, solar-weather, soaring-weather, forecast-confidence all build
  // `cityPath(city).replace(...)`), and `cityPath` was already imported here but unused, so this
  // line simply lost it. A path echoed back from the request self-canonicalises whatever was asked
  // for: `resolveCityAny` also answers on a place's ALIASES, so /air-quality-history/turkey/elmal
  // (the pre-migration slug of Elmalı, now `elmali`) rendered 200 and declared ITSELF canonical —
  // a dead slug claiming to be the original, with nothing pointing at the live URL. That is the
  // one duplicate class Google cannot resolve in our favour; it picks its own canonical and files
  // the page under "Duplicate, Google chose different canonical" (seen live 2026-08-29 on
  // /weather/france/h-nheim, the œ-slug of Hœnheim, before the redirect covered it).
  const path = cityPath(city).replace("/weather/", "/air-quality-history/");
  const canonical = `${SITE_URL}${path}`;
  const h = await getAirHistoryCached(city.lat, city.lon);
  const robots = microNicheRobots(city, hasAirHistoryData(h));
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(airHistoryLanguages(path, SITE_URL), city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogCityImage(city.name, country, "en", title, { kind: "airHistory", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, "en", title, { kind: "airHistory", cc: city.countryCode }) },
  };
}

export default async function AirQualityHistoryPage({ params }: Props) {
  const { slug } = await params;
  const city = await resolveCityAny(slug);
  if (!city) notFound();
  return <AirQualityHistory city={city} lang="en" slug={slug} />;
}
