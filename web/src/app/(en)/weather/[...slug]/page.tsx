import { cityForecastMeta } from "@/lib/forecast-availability";
import type { Metadata } from "next";
import { clampTitle } from "@/lib/seo/title-clamp";
import { notFound } from "next/navigation";
import { countryName, cityPath, cityHitMatchesSlug, cityHitYieldsToRegion, PRIMARY_CITY_MIN_POP, REGION_HUB_MIN_CITIES } from "@/lib/seo/place-format";
import { canonicalCityPath } from "@/lib/seo/city-canonical";
import { resolveCityServer } from "@/lib/seo/resolve-city-server";
import { citiesInRegion, resolveCityDb, resolveCityLoose, resolveRegion } from "@/lib/db/seo";
import { SITE_URL } from "@/lib/site";
import { seoDict, pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { isForecastVariant, variantStrings, VARIANT_MIN_POP, type ForecastVariant } from "@/lib/seo/forecast-variant";
import { CityWeather } from "@/components/seo/CityWeather";
import { controlledWeatherUi, controlledWeatherMetadata } from "@/components/seo/ControlledWeather";
import { RegionHub } from "@/components/seo/RegionHub";
import { getForecastCached } from "@/lib/seo/air-cached";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { primaryCityRobots } from "@/lib/seo/robots";
import { hasForecastData } from "@/lib/seo/data-quality";
import { windowVariantDescription } from "@/lib/seo/city-vertical-meta";
import { cityDescOverride } from "@/lib/seo/city-desc-overrides";
import { composeMetaDesc, fitMetaDesc } from "@/lib/seo/meta-description";
import { ps } from "@/lib/seo/i18n-seo-pages";

// Forecast HTML expires with the selected provider's data. Cache the data in the backend.
export const revalidate = 0;

interface Props {
  params: Promise<{ slug: string[] }>;
}

// Time-variant titles/descriptions come from the shared, localized variant copy
// (lib/seo/forecast-variant). This route is the EN surface, so it reads the "en"
// strings; the localized /<lang>/ route reads the per-language ones.
const VARIANT_META = variantStrings("en");

// Split a slug into an optional trailing time-variant + the city segments.
function parse(slug: string[]): { variant: ForecastVariant | null; citySegs: string[] } {
  const last = slug[slug.length - 1];
  if (slug.length >= 2 && isForecastVariant(last)) return { variant: last, citySegs: slug.slice(0, -1) };
  return { variant: null, citySegs: slug };
}

// Exact Postgres `places` resolution for the long-tail cities that ARE in the XML
// sitemap (the full ~5M-place gazetteer is streamed from Postgres) but are NOT in the
// in-memory `world-cities` subset resolveCityLoose reads — without this those millions
// of sitemap URLs fall through to the fuzzy geocode and can soft-404. DB-guarded: on any
// Postgres unavailability it returns null so the page still resolves via the geocode
// fallback with the DB down. Same `City` shape → rendered identically.
async function resolveCityDbSafe(segs: string[]) {
  try {
    return await resolveCityDb(segs);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { variant, citySegs } = parse(slug);
  const r = await resolveCityLoose(citySegs);
  // A loose city hit that is NOT the slug that was asked for is either a legitimate alias
  // (muenchen → munich) or a REGION HUB the city resolver captured. Only resolveRegion tells them
  // apart, and it runs ONLY for that mismatching minority — every URL the sitemap emits matches by
  // construction. If no region claims the path, the alias stands exactly as before.
  const regionFirst = !variant && r && (!cityHitMatchesSlug(r.city, citySegs) || cityHitYieldsToRegion(r.city)) ? await resolveRegion(slug) : null;
  if (r && !regionFirst) {
    const country = countryName(r.city.countryCode);
    // VERIFIED canonical, not merely built: a two-level URL is only canonical if it resolves back
    // to this place. /weather/india/rajasthan/rajgarh used to name /weather/india/rajgarh, which
    // serves Raigarh. See lib/seo/city-canonical.
    const basePath = await canonicalCityPath(r.city, citySegs);
    // Same-name places get their region in the <title>, matching the H1: two "Friedberg Weather"
    // results in one SERP are indistinguishable, and to a crawler they read as duplicates. The
    // variant titles below carry it too — /tomorrow and /weekend are just as ambiguous.
    const label = cityLabelWithRegion(r.city.name, r.city, "en");
    if (variant) {
      // clampTitle on the FINISHED title, not on the template. The clamp already runs over the
    // locale TABLES (maybeClampTitle), which covers the secondary verticals — but these titles are
    // built by interpolating a place name into a template, and a long place name is exactly what
    // pushes them over. Measured live 01.09.2026 on a 330-URL sample: 13 titles over 70 characters,
    // 6 of them region-qualified city pages. See lib/seo/title-clamp.
    const controlled = controlledWeatherUi ? await controlledWeatherMetadata(r.city, variant) : null;
    const forecast = controlled ? null : await getForecastCached(r.city.lat, r.city.lon, r.city.timezone);
    const liveMeta = cityForecastMeta(forecast && variant === "14-days" ? {daily:forecast.daily.slice(0,14)} : forecast, "en", seoDict("en").h1(label, country), seoDict("en").currentConditions, controlled?.days);
    const title = clampTitle(variant === "14-days" ? liveMeta.title : VARIANT_META.metaTitle[variant](label));
      const description = variant === "14-days" ? liveMeta.description : windowVariantDescription(variant, "en", r.city, VARIANT_META.metaDesc[variant](r.city.name, country));
      const canonical = `${SITE_URL}${basePath}/${variant}`;
      const robots = primaryCityRobots(r.city, controlled?.available ?? hasForecastData(forecast), VARIANT_MIN_POP);
      const indexable = !robots;
      return {
        title,
        description,
        robots,
        // Self-canonical variant URL + a full hreflang cluster at the VARIANT path
        // (all SEO languages carry variant copy, so no alternate 404s). Variant OG
        // card gets the variant title so the social preview matches the page.
        alternates: indexable
          ? { canonical, languages: pathHreflang(`${basePath}/${variant}`, SITE_URL) }
          : { canonical },
        openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogCityImage(r.city.name, country, "en", title, { variant, kind: "weather", cc: r.city.countryCode }) },
        twitter: { card: "summary_large_image", title, description, images: ogCityImage(r.city.name, country, "en", title, { variant, kind: "weather", cc: r.city.countryCode }) },
      };
    }
    const t = seoDict("en");
    const controlled = controlledWeatherUi ? await controlledWeatherMetadata(r.city) : null;
    const forecast = controlled ? null : await getForecastCached(r.city.lat, r.city.lon, r.city.timezone);
    const liveMeta = cityForecastMeta(forecast, "en", t.h1(label, country), t.currentConditions, controlled?.days);
    const title = clampTitle(liveMeta.title);
    // Lead with the hand-written profile where one exists (capitals, metropolises, holiday
    // destinations); composeMetaDesc cuts it at a clause boundary and keeps the intent template.
    const description = composeMetaDesc(cityDescOverride(r.city, "en", r.city.name), liveMeta.description);
    const canonical = `${SITE_URL}${basePath}`;
    const robots = primaryCityRobots(r.city, controlled?.available ?? hasForecastData(forecast), PRIMARY_CITY_MIN_POP);
    const indexable = !robots;
    return {
      title,
      description,
      robots,
      alternates: indexable ? { canonical, languages: pathHreflang(basePath, SITE_URL) } : { canonical },
      openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogCityImage(r.city.name, country, "en", title, { kind: "weather", cc: r.city.countryCode }) },
      twitter: { card: "summary_large_image", title, description, images: ogCityImage(r.city.name, country, "en", title, { kind: "weather", cc: r.city.countryCode }) },
    };
  }
  // /weather/<country>/<region> hub — either no city of that slug at all, or one that only
  // resembled it (regionFirst, already resolved above; never resolved twice).
  const reg = regionFirst ?? (variant ? null : await resolveRegion(slug));
  if (reg) {
    const country = countryName(reg.countryCode);
    const title = clampTitle(`${reg.regionName} Weather — Forecasts for Every City`);
    // The same dictionary entry the visible subtitle (RegionHub) and the /<lang>/ twins read — this
    // used to be a hand-copied English string that drifted from it. fitMetaDesc: a long region name
    // ("Mecklenburg-Western Pomerania") would otherwise push it past 160.
    const description = fitMetaDesc(ps("en", "region.metaDesc", { region: reg.regionName, country }));
    const regPath = `/weather/${reg.countrySlug}/${reg.regionSlug}`;
    const canonical = `${SITE_URL}${regPath}`;
    const indexable =
      (await citiesInRegion(reg.countryCode, reg.regionSlug, REGION_HUB_MIN_CITIES)).length >= REGION_HUB_MIN_CITIES;
    return {
      title,
      description,
      robots: indexable ? undefined : { index: false, follow: true },
      alternates: indexable ? { canonical, languages: pathHreflang(regPath, SITE_URL) } : { canonical },
      openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogCityImage(reg.regionName, country, "en", title, { kind: "weather", cc: reg.countryCode }) },
      twitter: { card: "summary_large_image", title, description, images: ogCityImage(reg.regionName, country, "en", title, { kind: "weather", cc: reg.countryCode }) },
    };
  }
  // Not in the curated dataset (e.g. a reverse-geocoded admin name like
  // "delegation-de-djerba-midoun") — geocode it so the page is reachable + (if
  // populated) indexable instead of 404ing. Canonical points at the resolved city's
  // clean path so Google consolidates any messy alias onto the real page.
  const fb = reg ? null : ((await resolveCityDbSafe(citySegs)) ?? (await resolveCityServer(citySegs)));
  if (fb) {
    const country = countryName(fb.countryCode);
    const basePath = cityPath(fb);
    const canonical = `${SITE_URL}${basePath}${variant ? `/${variant}` : ""}`;
    const controlled = controlledWeatherUi ? await controlledWeatherMetadata(fb, variant ?? undefined) : null;
    const forecast = controlled ? null : await getForecastCached(fb.lat, fb.lon, fb.timezone);
    const t = seoDict("en");
    const liveMeta = cityForecastMeta(forecast && variant === "14-days" ? {daily:forecast.daily.slice(0,14)} : forecast, "en", t.h1(fb.name, country), t.currentConditions, controlled?.days);
    const title = clampTitle(variant && variant !== "14-days" ? VARIANT_META.metaTitle[variant](fb.name) : liveMeta.title);
    const description = windowVariantDescription(variant, "en", fb, variant && variant !== "14-days" ? VARIANT_META.metaDesc[variant](fb.name, country) : liveMeta.description);
    const robots = primaryCityRobots(fb, controlled?.available ?? hasForecastData(forecast), variant ? VARIANT_MIN_POP : PRIMARY_CITY_MIN_POP);
    const indexable = !robots;
    return {
      title,
      description,
      robots,
      alternates: indexable
        ? { canonical, languages: pathHreflang(`${basePath}${variant ? `/${variant}` : ""}`, SITE_URL) }
        : { canonical },
      openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website", images: ogCityImage(fb.name, country, "en", title, { variant: variant ?? undefined, kind: "weather", cc: fb.countryCode }) },
      twitter: { card: "summary_large_image", title, description, images: ogCityImage(fb.name, country, "en", title, { variant: variant ?? undefined, kind: "weather", cc: fb.countryCode }) },
    };
  }
  return { title: "Weather — location not found" };
}

export default async function CityWeatherPage({ params }: Props) {
  const { slug } = await params;
  const { variant, citySegs } = parse(slug);
  const r = await resolveCityLoose(citySegs);
  // A loose city hit that is NOT the slug that was asked for is either a legitimate alias
  // (muenchen → munich) or a REGION HUB the city resolver captured. Only resolveRegion tells them
  // apart, and it runs ONLY for that mismatching minority — every URL the sitemap emits matches by
  // construction. If no region claims the path, the alias stands exactly as before.
  const regionFirst = !variant && r && (!cityHitMatchesSlug(r.city, citySegs) || cityHitYieldsToRegion(r.city)) ? await resolveRegion(slug) : null;
  if (regionFirst) return <RegionHub region={regionFirst} lang="en" />;
  if (r) return <CityWeather city={r.city} lang="en" variant={variant ?? undefined} />;
  if (!variant) {
    const reg = await resolveRegion(slug);
    if (reg) return <RegionHub region={reg} lang="en" />;
  }
  const fb = (await resolveCityDbSafe(citySegs)) ?? (await resolveCityServer(citySegs));
  if (fb) return <CityWeather city={fb} lang="en" variant={variant ?? undefined} />;
  notFound();
}
