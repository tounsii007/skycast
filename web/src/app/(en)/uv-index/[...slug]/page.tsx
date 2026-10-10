import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { topCityParams } from "@/lib/db/seo";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { cityDataRobots } from "@/lib/seo/robots";
import { getUvCached } from "@/lib/seo/uv-cached";
import { hasUvData } from "@/lib/seo/data-quality";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";
import { gbViewTitle } from "@/lib/seo/gb-city-copy";
import { usViewTitle } from "@/lib/seo/us-city-copy";
import { capitalViewTitle } from "@/lib/seo/capital-city-copy";
import { auViewTitle } from "@/lib/seo/au-city-copy";
import { naViewTitle } from "@/lib/seo/nafrica-en-city-copy";
import { UvIndex } from "@/components/seo/UvIndex";

export const revalidate = 1800;

interface Props {
  params: Promise<{ slug: string[] }>;
}

export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return await topCityParams(24);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const city = await resolveCityAny(slug);
  if (!city) return { title: "UV index — location not found" };
  const country = countryName(city.countryCode);
  // The heading carries the region for same-name places (place-disambiguation.ts); the <title>
  // has to match it, or the SERP row stays as ambiguous as the page used to be.
  const cityTitle = cityLabelWithRegion(city.name, city, "en");
  // And the capital/world-city layer in front of it, from the per-view probe: ``uv index today` 186 and `uv index by month` 113; "Sun Safety" and the seven-day frame draw neither.`
  // Returns undefined for every other place and every other language, so nothing else moves.
  // See lib/seo/capital-city-copy (capitalViewTitle).
  const title = gbViewTitle("uv", cityTitle, "en", city)
    ?? usViewTitle("uv", cityTitle, "en", city)
    ?? auViewTitle("uv", cityTitle, "en", city)
    // North Africa in English. "Sun Safety", which the shared template says, is 0 of 20 lists;
    // `uv index today` is the phrase. Six of the twenty places also ask for a MONTH here and
    // UvIndex has no monthly series, so this ladder does not promise one. See
    // lib/seo/nafrica-en-city-copy (naViewTitle).
    ?? naViewTitle("uv", cityTitle, "en", city)
    ?? capitalViewTitle("uv", cityTitle, "en", city) ?? ps("en", "uv.metaTitle", { city: cityTitle });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's
  // snippet stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("uv", "en", city, ps("en", "uv.metaDesc", { city: city.name, country }));
  const path = cityPath(city).replace("/weather/", "/uv-index/");
  const canonical = `${SITE_URL}${path}`;
  const data = await getUvCached(city.lat, city.lon);
  const robots = cityDataRobots(city, hasUvData(data));
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(pathHreflang(path, SITE_URL), city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogCityImage(city.name, country, "en", title, { kind: "uv", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, "en", title, { kind: "uv", cc: city.countryCode }) },
  };
}

export default async function UvIndexPage({ params }: Props) {
  const { slug } = await params;
  const city = await resolveCityAny(slug);
  if (!city) notFound();
  return <UvIndex city={city} lang="en" slug={slug} />;
}
