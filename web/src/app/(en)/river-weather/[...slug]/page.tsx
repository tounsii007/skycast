import type { Metadata } from "next";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { notFound } from "next/navigation";
import { countryName } from "@/lib/seo/place-format";
import { topCityParams } from "@/lib/db/seo";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { resolveRiverPlace } from "@/lib/seo/flood-rivers";
import { viewPath, riverViewPath } from "@/lib/seo/view-path";
import { cityDataRobots } from "@/lib/seo/robots";
import { getFloodCached } from "@/lib/seo/air-cached";
import { hasFloodData } from "@/lib/seo/data-quality";
import { SITE_URL } from "@/lib/site";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";
import { capitalViewTitle } from "@/lib/seo/capital-city-copy";
import { auViewTitle } from "@/lib/seo/au-city-copy";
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
  // And the capital/world-city branch in front of it, from the per-view probe: this one also gains ONLY THE COUNTRY. `<city> river level` scored 9 of 12 but the result is
  // CONTAMINATED — "new madrid mississippi river level", "longest river in lisbon" — and
  // `<city> river weather` 6 of 12 returned "london eye river cruise weather". A probe that
  // answers about somewhere else is not evidence.
  // See lib/seo/capital-city-copy (capitalViewTitle). Undefined everywhere else.
  const title = riverCity
    ? ps("en", "river.metaTitleRiver", { river: city.name })
    : (auViewTitle("river", cityLabelWithRegion(city.name, city, "en"), "en", city)
      ?? capitalViewTitle("river", cityLabelWithRegion(city.name, city, "en"), "en", city)
      ?? ps("en", "river.metaTitle", { city: cityLabelWithRegion(city.name, city, "en") }));
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's
  // snippet stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("flood", "en", city, ps("en", "river.metaDesc", { city: city.name, country }));
  // Cross-canonical: /flood-risk is the single canonical Fluss-Seite — same GloFAS discharge,
  // rendered by the same component. river-weather stays live and crawlable but consolidates ALL
  // ranking signals to its flood-risk twin so the two never self-cannibalise. No hreflang cluster
  // here: the canonical target owns the language cluster.
  // Built by the SAME rule flood-risk builds its own canonical with (the shared view-path source),
  // or the consolidation lands on a URL flood-risk does not claim: echoing the request segments
  // pointed both views at whatever alias or casing the visitor sent — /river-weather/Germany/RHINE
  // consolidated onto /flood-risk/Germany/RHINE, a URL in no sitemap (measured 2026-08-29).
  const floodPath = riverCity ? riverViewPath("flood-risk", riverCity) : viewPath("flood-risk", city);
  const canonical = floodPath ? `${SITE_URL}${floodPath}` : undefined;
  const data = await getFloodCached(city.lat, city.lon);
  // No flood-risk URL to consolidate onto ⇒ no canonical, and this page must not be indexed on its
  // own either: it exists only as the everyday framing of its flood-risk twin.
  const robots = floodPath ? cityDataRobots(city, hasFloodData(data)) : { index: false, follow: true };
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
  // See the flood-risk twin: `city` carries the curated pair on the river branch, so the component
  // rebuilds its URLs from the resolved subject instead of from the request segments.
  return <RiverFlood city={city} lang="en" variant="river" river={!!riverCity} />;
}
