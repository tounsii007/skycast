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
import { ps, floodLanguages } from "@/lib/seo/i18n-seo-pages";
import { OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { RiverFlood } from "@/components/seo/RiverFlood";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";
import { gbViewTitle } from "@/lib/seo/gb-city-copy";
import { usViewTitle } from "@/lib/seo/us-city-copy";
import { capitalViewTitle } from "@/lib/seo/capital-city-copy";
import { auViewTitle } from "@/lib/seo/au-city-copy";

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
  // And the capital/world-city branch in front of it, from the per-view probe: `<city> flooding` 12 of 12 ("lisbon flooding today") and `<city> flood risk` 8 of 12,
  // against the shipped tail "River Discharge", which is the hydrologist's word. Only on the
  // CITY branch: a named-river page is about the river and keeps the title that says so.
  // See lib/seo/capital-city-copy (capitalViewTitle). Undefined everywhere else.
  const title = riverCity
    ? ps("en", "flood.metaTitleRiver", { river: city.name })
    : (gbViewTitle("flood", cityLabelWithRegion(city.name, city, "en"), "en", city)
      ?? usViewTitle("flood", cityLabelWithRegion(city.name, city, "en"), "en", city)
      ?? auViewTitle("flood", cityLabelWithRegion(city.name, city, "en"), "en", city)
      ?? capitalViewTitle("flood", cityLabelWithRegion(city.name, city, "en"), "en", city)
      ?? ps("en", "flood.metaTitle", { city: cityLabelWithRegion(city.name, city, "en") }));
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's
  // snippet stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("flood", "en", city, ps("en", "flood.metaDesc", { city: city.name, country }));
  // Both branches name the RESOLVED subject; NEITHER echoes the request segments. That echo is the
  // whole defect: flood-rivers matches case-insensitively, so /flood-risk/Turkey/Sakarya answered
  // 200 with a mixed-case self-canonical AND 70 hreflang entries aimed at it, and the city branch
  // let the dead slug in /flood-risk/turkey/sanl-urfa declare itself canonical (both measured
  // 2026-08-29). River branch: the curated `country`/`slug` pair, because for 9 of the 385 entries
  // that hand-written country slug is not the derived one (TR "turkey", CD "dr-congo",
  // BA "bosnia-and-herzegovina", MM "myanmar") and only the curated pair is in the sitemap.
  const path = riverCity ? riverViewPath("flood-risk", riverCity) : viewPath("flood-risk", city);
  const canonical = path ? `${SITE_URL}${path}` : undefined;
  // Shared per-request fetch — the render probes the same cache, so a cell with no real river is
  // noindexed by both metadata and body (hasFloodData), never thin-indexed.
  const data = await getFloodCached(city.lat, city.lon);
  // No publishable path (a place whose slug yields no safe segment, a shadowed twin without its
  // region) ⇒ nothing to declare canonical. A page that cannot name its own URL must not compete
  // for one, so it goes noindex,follow rather than shipping a canonical that names someone else.
  const robots = path ? cityDataRobots(city, hasFloodData(data)) : { index: false, follow: true };
  return {
    robots,
    title,
    description,
    alternates: path && !robots ? { canonical, languages: cityHreflang(floodLanguages(path, SITE_URL), city) } : { canonical },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogCityImage(city.name, country, "en", title, { kind: "flood", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, "en", title, { kind: "flood", cc: city.countryCode }) },
  };
}

export default async function FloodRiskPage({ params }: Props) {
  const { slug } = await params;
  const riverCity = resolveRiverPlace(slug);
  const city = riverCity ?? (await resolveCityAny(slug));
  if (!city) notFound();
  // `city` IS the curated river place on the river branch (it carries countrySlugOverride), which
  // is all RiverFlood needs to rebuild its own URLs — the request segments are no longer passed in.
  return <RiverFlood city={city} lang="en" variant="flood" river={!!riverCity} />;
}
