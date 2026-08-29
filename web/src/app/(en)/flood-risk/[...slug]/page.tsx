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
import { ps, floodLanguages } from "@/lib/seo/i18n-seo-pages";
import { OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { RiverFlood } from "@/components/seo/RiverFlood";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";

// GloFAS discharge updates daily; the snap + climatology fetch is heavy, so the long tail stays
// on-demand ISR with a 6-hour window (matching the flood upstream's own cache).
export const revalidate = 21600;

interface Props {
  params: Promise<{ slug: string[] }>;
}

export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  // Heavy per-city fetch — prerender only a small seed at build; the rest is on-demand ISR.
  if (SKIP_DETAIL_PRERENDER) return [];
  return await topCityParams(8);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const riverCity = resolveRiverPlace(slug);
  const city = riverCity ?? (await resolveCityAny(slug));
  if (!city) return { title: "Flood risk — location not found" };
  const country = countryName(city.countryCode);
  // Same-name places carry their region in the <title> here too — the river branch does not,
  // because a river's name is not ambiguous in the way a town's is.
  const title = riverCity ? ps("en", "flood.metaTitleRiver", { river: city.name }) : ps("en", "flood.metaTitle", { city: cityLabelWithRegion(city.name, city, "en") });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's
  // snippet stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("flood", "en", city, ps("en", "flood.metaDesc", { city: city.name, country }));
  // City branch: from the RESOLVED place (see the note in air-quality-history — an echoed request
  // path lets an alias declare itself canonical). River branch: NOT cityPath. A river's URL is the
  // curated `country`/`slug` pair from flood-rivers, and that hand-written country slug is not
  // always the one countrySlug() derives — TR is "turkey" there, CD "dr-congo", BA
  // "bosnia-and-herzegovina" — so cityPath would canonicalise the ~200 river pages onto URLs that
  // are in no sitemap. The curated pair is what riverPaths() advertises, so it is the canonical.
  const path = riverCity
    ? `/flood-risk/${slug.join("/")}`
    : cityPath(city).replace("/weather/", "/flood-risk/");
  const canonical = `${SITE_URL}${path}`;
  // Shared per-request fetch — the render probes the same cache, so a cell with no real river is
  // noindexed by both metadata and body (hasFloodData), never thin-indexed.
  const data = await getFloodCached(city.lat, city.lon);
  const robots = cityDataRobots(city, hasFloodData(data));
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(floodLanguages(path, SITE_URL), city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogCityImage(city.name, country, "en", title, { kind: "flood", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, "en", title, { kind: "flood", cc: city.countryCode }) },
  };
}

export default async function FloodRiskPage({ params }: Props) {
  const { slug } = await params;
  const riverCity = resolveRiverPlace(slug);
  const city = riverCity ?? (await resolveCityAny(slug));
  if (!city) notFound();
  return <RiverFlood city={city} lang="en" slug={slug} variant="flood" river={!!riverCity} />;
}
