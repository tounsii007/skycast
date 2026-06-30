import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resolveCityLoose, resolveRegion, countryName, cityPath, topCityParams, cityIsIndexable } from "@/lib/seo/locations";
import { resolveCityServer } from "@/lib/seo/resolve-city-server";
import { SITE_URL } from "@/lib/site";
import { seoDict, pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { isForecastVariant, type ForecastVariant } from "@/lib/seo/forecast-variant";
import { seoRobots } from "@/lib/seo/robots";
import { CityWeather } from "@/components/seo/CityWeather";
import { RegionHub } from "@/components/seo/RegionHub";

// ISR: each city page is generated on first request and re-validated every 30 min.
export const revalidate = 1800;

// Pre-render the busiest cities at build (SSG); the long tail (~234 k) + the
// time-variants are generated on-demand and cached.
export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  return topCityParams(50);
}

interface Props {
  params: Promise<{ slug: string[] }>;
}

// Time-variant titles/descriptions (EN). {c}=city, {co}=country.
const VARIANT_META: Record<ForecastVariant, { title: (c: string) => string; desc: (c: string, co: string) => string }> = {
  tomorrow: {
    title: (c) => `${c} Weather Tomorrow — Hourly Forecast`,
    desc: (c, co) => `Tomorrow's weather for ${c}, ${co}: temperature, conditions, rain chance, wind and UV — plus the full hourly and 16-day forecast.`,
  },
  weekend: {
    title: (c) => `${c} Weekend Weather Forecast`,
    desc: (c, co) => `This weekend's weather for ${c}, ${co}: Saturday and Sunday highs, lows, conditions and rain chance.`,
  },
  "14-days": {
    title: (c) => `${c} 14-Day Weather Forecast`,
    desc: (c, co) => `The 14-day weather forecast for ${c}, ${co}: daily highs, lows, conditions, rain chance and UV for the next two weeks.`,
  },
  hourly: {
    title: (c) => `${c} Hourly Weather Forecast`,
    desc: (c, co) => `Hour-by-hour weather for ${c}, ${co}: temperature, rain chance and conditions through the next 24 hours.`,
  },
};

// Split a slug into an optional trailing time-variant + the city segments.
function parse(slug: string[]): { variant: ForecastVariant | null; citySegs: string[] } {
  const last = slug[slug.length - 1];
  if (slug.length >= 2 && isForecastVariant(last)) return { variant: last, citySegs: slug.slice(0, -1) };
  return { variant: null, citySegs: slug };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { variant, citySegs } = parse(slug);
  const r = resolveCityLoose(citySegs);
  if (r) {
    const country = countryName(r.city.countryCode);
    const basePath = cityPath(r.city);
    if (variant) {
      const vm = VARIANT_META[variant];
      const title = vm.title(r.city.name);
      const description = vm.desc(r.city.name, country);
      const canonical = `${SITE_URL}${basePath}/${variant}`;
      return {
        title,
        description,
        robots: seoRobots(r.city.pop, 1),
        alternates: { canonical },
        openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website" },
        twitter: { card: "summary_large_image", title, description },
      };
    }
    const t = seoDict("en");
    const title = t.metaTitle(r.city.name);
    const description = t.metaDesc(r.city.name, country);
    const canonical = `${SITE_URL}${basePath}`;
    return {
      title,
      description,
      robots: cityIsIndexable(r.city.countryCode, r.city.pop) ? undefined : { index: false, follow: true },
      alternates: { canonical, languages: pathHreflang(basePath, SITE_URL) },
      openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website" },
      twitter: { card: "summary_large_image", title, description },
    };
  }
  // /weather/<country>/<region> hub (no city of that slug).
  const reg = variant ? null : resolveRegion(slug);
  if (reg) {
    const country = countryName(reg.countryCode);
    const title = `${reg.regionName} Weather — Forecasts for Every City`;
    const description = `Weather across ${reg.regionName}, ${country}: current conditions and the 16-day forecast for every city in the region.`;
    const regPath = `/weather/${reg.countrySlug}/${reg.regionSlug}`;
    const canonical = `${SITE_URL}${regPath}`;
    return {
      title,
      description,
      alternates: { canonical, languages: pathHreflang(regPath, SITE_URL) },
      openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website" },
      twitter: { card: "summary_large_image", title, description },
    };
  }
  // Not in the curated dataset (e.g. a reverse-geocoded admin name like
  // "delegation-de-djerba-midoun") — geocode it so the page is reachable + (if
  // populated) indexable instead of 404ing. Canonical points at the resolved city's
  // clean path so Google consolidates any messy alias onto the real page.
  const fb = reg ? null : await resolveCityServer(citySegs);
  if (fb) {
    const country = countryName(fb.countryCode);
    const basePath = cityPath(fb);
    const canonical = `${SITE_URL}${basePath}${variant ? `/${variant}` : ""}`;
    const title = variant ? VARIANT_META[variant].title(fb.name) : seoDict("en").metaTitle(fb.name);
    const description = variant ? VARIANT_META[variant].desc(fb.name, country) : seoDict("en").metaDesc(fb.name, country);
    return {
      title,
      description,
      robots: cityIsIndexable(fb.countryCode, fb.pop) ? undefined : { index: false, follow: true },
      alternates: { canonical, languages: pathHreflang(basePath, SITE_URL) },
      openGraph: { title, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE.en, alternateLocale: altLocales("en"), type: "website" },
      twitter: { card: "summary_large_image", title, description },
    };
  }
  return { title: "Weather — location not found" };
}

export default async function CityWeatherPage({ params }: Props) {
  const { slug } = await params;
  const { variant, citySegs } = parse(slug);
  const r = resolveCityLoose(citySegs);
  if (r) return <CityWeather city={r.city} lang="en" variant={variant ?? undefined} />;
  if (!variant) {
    const reg = resolveRegion(slug);
    if (reg) return <RegionHub region={reg} lang="en" />;
  }
  const fb = await resolveCityServer(citySegs);
  if (fb) return <CityWeather city={fb} lang="en" variant={variant ?? undefined} />;
  notFound();
}
