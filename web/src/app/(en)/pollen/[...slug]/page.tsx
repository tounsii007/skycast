import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { topCityParams } from "@/lib/db/seo";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { cityDataRobots } from "@/lib/seo/robots";
import { hasPollenData, isPollenCoverage } from "@/lib/pollen-region";
import { getAirExtCached } from "@/lib/seo/air-cached";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { gbViewTitle } from "@/lib/seo/gb-city-copy";
import { capitalViewTitle } from "@/lib/seo/capital-city-copy";
import { auViewTitle } from "@/lib/seo/au-city-copy";
import { Pollen } from "@/components/seo/Pollen";

export const revalidate = 1800;

interface Props {
  params: Promise<{ slug: string[] }>;
}

export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return await topCityParams(24); // prerender the top cities at build; the long tail stays on-demand ISR
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const city = await resolveCityAny(slug);
  if (!city) return { title: "Pollen forecast — location not found" };
  const country = countryName(city.countryCode);
  // The heading carries the region for same-name places (place-disambiguation.ts); the <title>
  // has to match it, or the SERP row stays as ambiguous as the page used to be.
  const cityTitle = cityLabelWithRegion(city.name, city, "en");
  // And the capital/world-city layer in front of it, from the per-view probe: `the English product word is `pollen count` (154 continuations), not "pollen forecast" (29) — the mirror image of German.`
  // Returns undefined for every other place and every other language, so nothing else moves.
  // See lib/seo/capital-city-copy (capitalViewTitle).
  const title = gbViewTitle("pollen", cityTitle, "en", city)
    ?? auViewTitle("pollen", cityTitle, "en", city)
    ?? capitalViewTitle("pollen", cityTitle, "en", city) ?? ps("en", "pollen.metaTitle", { city: cityTitle });
  const description = ps("en", "pollen.metaDesc", { city: city.name, country });
  const path = cityPath(city).replace("/weather/", "/pollen/");
  const canonical = `${SITE_URL}${path}`;
  const covered = isPollenCoverage(city.lat, city.lon);
  const ext = covered ? await getAirExtCached(city.lat, city.lon) : null;
  const robots = cityDataRobots(city, covered && hasPollenData(ext));
  // Pollen is CAMS-Europe-only: outside the domain (e.g. the Canary Islands) Open-Meteo returns
  // all-null, so the page is thin "no data" content — noindex it rather than let it compete.
  // The live payload must also contain substantive pollen measurements; mere provider success
  // or an object shell is insufficient. The same validator protects the rendered fallback.
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(pathHreflang(path, SITE_URL), city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogCityImage(city.name, country, "en", title, { kind: "pollen", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, "en", title, { kind: "pollen", cc: city.countryCode }) },
  };
}

export default async function PollenPage({ params }: Props) {
  const { slug } = await params;
  const city = await resolveCityAny(slug);
  if (!city) notFound();
  return <Pollen city={city} lang="en" slug={slug} />;
}
