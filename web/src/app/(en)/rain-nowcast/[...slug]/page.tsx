import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { countryName, cityPath } from "@/lib/seo/place-format";
import { topCityParams } from "@/lib/db/seo";
import { resolveCityAny } from "@/lib/seo/resolve-city-server";
import { cityDataRobots } from "@/lib/seo/robots";
import { getNowcastCached } from "@/lib/seo/nowcast-cached";
import { hasNowcastData } from "@/lib/seo/data-quality";
import { SITE_URL } from "@/lib/site";
import { nowcastRadarProvider, nowcastTitle } from "@/lib/seo/nowcast-title";
import { pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { cityHreflang } from "@/lib/seo/city-hreflang";
import { ogCityImage } from "@/lib/seo/og-url";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { cityVerticalDescription } from "@/lib/seo/city-vertical-meta";
import { gbViewTitle } from "@/lib/seo/gb-city-copy";
import { usViewTitle } from "@/lib/seo/us-city-copy";
import { capitalViewTitle } from "@/lib/seo/capital-city-copy";
import { auViewTitle } from "@/lib/seo/au-city-copy";
import { RainNowcast } from "@/components/seo/RainNowcast";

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
  if (!city) return { title: "Rain Nowcast — location not found" };
  const country = countryName(city.countryCode);
  // The heading carries the region for same-name places (place-disambiguation.ts); the <title>
  // has to match it, or the SERP row stays as ambiguous as the page used to be.
  const cityTitle = cityLabelWithRegion(city.name, city, "en");
  // "Rain Radar" wording only where the page really shows a radar (nowcast-title.ts).
  const hasRadar = nowcastRadarProvider(city) != null;
  // And the capital/world-city layer in front of it, from the per-view probe: `"rain radar" is right (182 lists) and `live` is its first continuation (103); only the country was missing. Gated on hasRadar, like the German branch: a place with no radar must keep the title that says so.`
  // Returns undefined for every other place and every other language, so nothing else moves.
  // See lib/seo/capital-city-copy (capitalViewTitle).
  // ── AND THE TWO ENGLISH MARKETS SIT ON OPPOSITE SIDES OF THIS GATE ─────────────────────────
  //
  // The American ladder leads on "Weather Radar" (20/20 at rank 1, against the shared
  // template's British "Rain Radar" at 10/20) and therefore belongs INSIDE the hasRadar
  // branch, beside the Australian and capital layers: NOAA MRMS covers the contiguous US, so
  // the fourteen Alaskan and Hawaiian rows of us-city-facts correctly fall through to the
  // `_noradar` wording.
  //
  // The British ladder belongs in the OTHER branch, and that is the finding rather than a
  // detail: `rain radar` is 20 of 20 at rank 1 in the British market — the strongest secondary
  // phrase measured there — and lib/radar/coverage.ts carries no British radar at all (DWD,
  // FMI, NOAA, MSC and nothing else), so `nowcastRadarProvider` is null for every one of the
  // 476 British places. Putting the market's own word in the title here would re-open exactly
  // the hole nowcast-title.ts was written to close. What the British ladder says instead is
  // `rain today` (19/20) and `rain forecast` (20/20), both at rank 3 and both answerable.
  const title = (hasRadar
    ? usViewTitle("nowcast", cityTitle, "en", city)
      ?? auViewTitle("nowcast", cityTitle, "en", city)
      ?? capitalViewTitle("nowcast", cityTitle, "en", city)
    : gbViewTitle("nowcast", cityTitle, "en", city))
    ?? nowcastTitle("en", "metaTitle", hasRadar, { city: cityTitle });
  // Lead with the same evergreen, per-city paragraph the body opens with, so this view's
  // snippet stops being one template sentence repeated across every city in it.
  const description = cityVerticalDescription("rain", "en", city, nowcastTitle("en", "metaDesc", hasRadar, { city: city.name, country }));
  const path = cityPath(city).replace("/weather/", "/rain-nowcast/");
  const canonical = `${SITE_URL}${path}`;
  const data = await getNowcastCached(city.lat, city.lon);
  const robots = cityDataRobots(city, hasNowcastData(data));
  return {
    robots,
    title,
    description,
    alternates: robots ? { canonical } : { canonical, languages: cityHreflang(pathHreflang(path, SITE_URL), city) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogCityImage(city.name, country, "en", title, { kind: "nowcast", cc: city.countryCode }) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(city.name, country, "en", title, { kind: "nowcast", cc: city.countryCode }) },
  };
}

export default async function RainNowcastPage({ params }: Props) {
  const { slug } = await params;
  const city = await resolveCityAny(slug);
  if (!city) notFound();
  return <RainNowcast city={city} lang="en" slug={slug} />;
}
