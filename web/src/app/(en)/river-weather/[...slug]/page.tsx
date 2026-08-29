import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { notFound } from "next/navigation";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { topCityParams } from "@/lib/db/seo";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { resolveRiverPlace } from "@/lib/seo/flood-rivers";
import { cityDataRobots } from "@/lib/seo/robots";
import { getFloodCached } from "@/lib/seo/air-cached";
import { hasFloodData } from "@/lib/seo/data-quality";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";
import { RiverFlood } from "@/components/seo/RiverFlood";

// Same GloFAS source as /flood-risk (one shared per-request fetch), framed around everyday flow.
export const revalidate = 21600;

interface Props {
  params: Promise<{ slug: string[] }>;
}

export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return await topCityParams(8);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const riverCity = resolveRiverPlace(slug);
  const city = riverCity ?? (await resolveCityAny(slug));
  if (!city) return { title: "River weather — location not found" };
  const country = countryName(city.countryCode);
  // Same-name places carry their region in the <title> here too — the river branch does not,
  // because a river's name is not ambiguous in the way a town's is.
  const title = riverCity ? ps("en", "river.metaTitleRiver", { river: city.name }) : ps("en", "river.metaTitle", { city: cityLabelWithRegion(city.name, city, "en") });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's
  // snippet stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("flood", "en", city, ps("en", "river.metaDesc", { city: city.name, country }));
  // Cross-canonical: /flood-risk is the single canonical Fluss-Seite — same GloFAS discharge,
  // rendered by the same component. river-weather stays live and crawlable but consolidates ALL
  // ranking signals to its flood-risk twin so the two never self-cannibalise. No hreflang cluster
  // here: the canonical target owns the language cluster.
  // Built the same way flood-risk builds its own canonical, or the consolidation lands on a URL
  // flood-risk does not claim: an alias request would have pointed both views at the alias.
  const floodPath = riverCity
    ? `/flood-risk/${slug.join("/")}`
    : cityPath(city).replace("/weather/", "/flood-risk/");
  const canonical = `${SITE_URL}${floodPath}`;
  const data = await getFloodCached(city.lat, city.lon);
  const robots = cityDataRobots(city, hasFloodData(data));
  return {
    robots,
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogCityImage(city.name, country, "en", title, { kind: "river", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, "en", title, { kind: "river", cc: city.countryCode }) },
  };
}

export default async function RiverWeatherPage({ params }: Props) {
  const { slug } = await params;
  const riverCity = resolveRiverPlace(slug);
  const city = riverCity ?? (await resolveCityAny(slug));
  if (!city) notFound();
  return <RiverFlood city={city} lang="en" slug={slug} variant="river" river={!!riverCity} />;
}
