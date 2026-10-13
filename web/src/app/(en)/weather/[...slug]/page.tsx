import type { Metadata } from "next";
import { clampTitle } from "@/lib/seo/title-clamp";
import { SKIP_DETAIL_PRERENDER } from "@/lib/build-flags";
import { notFound } from "next/navigation";
import { countryName, cityPath, cityHitMatchesSlug, cityHitYieldsToRegion, PRIMARY_CITY_MIN_POP, REGION_HUB_MIN_CITIES } from "@/lib/seo/place-format";
import { canonicalCityPath } from "@/lib/seo/city-canonical";
import { citiesInRegion, topCityParams } from "@/lib/db/seo";
// Dieselbe Auflösung braucht generateMetadata UND der Seitenkörper; die Schicht darüber
// macht daraus EINEN Abruf je Anfrage. Siehe lib/seo/resolve-request-cached.
import {
  resolveCityDbSafeOnce,
  resolveCityLooseOnce,
  placeStoreOutage,
  resolveCityGeocodeCappedOnce,
  resolveCityServerOnce,
  resolveRegionOnce,
} from "@/lib/seo/resolve-request-cached";
import { SITE_URL } from "@/lib/site";
import { seoDict, pathHreflang, OG_LOCALE, altLocales } from "@/lib/seo/i18n-seo";
import { ogCityImage } from "@/lib/seo/og-url";
import { isForecastVariant, variantStrings, VARIANT_MIN_POP, type ForecastVariant } from "@/lib/seo/forecast-variant";
import { CityWeather } from "@/components/seo/CityWeather";
import { RegionHub } from "@/components/seo/RegionHub";
import { getForecastCached } from "@/lib/seo/air-cached";
import { cityLabelWithRegion } from "@/lib/seo/place-disambiguation";
import { primaryCityRobots, bareCityPathRobots } from "@/lib/seo/robots";
import { hasForecastData } from "@/lib/seo/data-quality";
import { windowVariantDescription } from "@/lib/seo/city-vertical-meta";
import { cityDescOverride } from "@/lib/seo/city-desc-overrides";
import { usCityTitle } from "@/lib/seo/us-city-copy";
import { gbCityTitle } from "@/lib/seo/gb-city-copy";
import { capitalCityTitle, capitalViewTitle } from "@/lib/seo/capital-city-copy";
import { auCityTitle, auViewTitle } from "@/lib/seo/au-city-copy";
import { naCityTitle } from "@/lib/seo/nafrica-en-city-copy";
import { composeMetaDesc, fitMetaDesc } from "@/lib/seo/meta-description";
import { ps } from "@/lib/seo/i18n-seo-pages";
import { countrySlugHint } from "@/lib/seo/country-slug-hint";
import { NotFoundView } from "@/components/seo/NotFoundView";

// ISR: each city page is generated on first request and re-validated every 30 min.
export const revalidate = 1800;

// Pre-render the busiest cities at build (SSG); the long tail (~234 k) + the
// time-variants are generated on-demand and cached.
export async function generateStaticParams(): Promise<{ slug: string[] }[]> {
  if (SKIP_DETAIL_PRERENDER) return [];
  return await topCityParams(50);
}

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
const resolveCityDbSafe = resolveCityDbSafeOnce;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { variant, citySegs } = parse(slug);
  const r = await resolveCityLooseOnce(citySegs);
  // A loose city hit that is NOT the slug that was asked for is either a legitimate alias
  // (muenchen → munich) or a REGION HUB the city resolver captured. Only resolveRegion tells them
  // apart, and it runs ONLY for that mismatching minority — every URL the sitemap emits matches by
  // construction. If no region claims the path, the alias stands exactly as before.
  const regionFirst = !variant && r && (!cityHitMatchesSlug(r.city, citySegs) || cityHitYieldsToRegion(r.city)) ? await resolveRegionOnce(slug) : null;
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
    // The capital door belongs on the variant branch too, and the reason is the measurement:
    // across 221 capitals the COUNTRY outranks every horizon word as a search add-on, and on the
    // SERP for "tunis weather" all ten competitor titles carry it. The shipped variant template
    // takes the city alone — metaTitle is (c: string) => string — so every variant family was
    // naming no country: /tomorrow and /weekend until v1.40.11, /14-days and /hourly until now.
    //
    // No narrowing any more. ForecastVariant is exactly "tomorrow" | "weekend" | "14-days" |
    // "hourly" and all four are CapitalCityView members since 09.10.2026, so the variant passes
    // straight through and the compiler is the thing that keeps the two vocabularies aligned.
    // A hand-written condition here would have to be remembered the next time one is added.
    const title = clampTitle(
      auViewTitle(variant, label, "en", r.city)
        ?? capitalViewTitle(variant, label, "en", r.city) ?? VARIANT_META.metaTitle[variant](label));
      const description = windowVariantDescription(variant, "en", r.city, VARIANT_META.metaDesc[variant](r.city.name, country));
      const canonical = `${SITE_URL}${basePath}/${variant}`;
      const robots = bareCityPathRobots(citySegs) ?? primaryCityRobots(r.city, hasForecastData(await getForecastCached(r.city.lat, r.city.lon, r.city.timezone)), VARIANT_MIN_POP);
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
    // US places get their own English title: it carries the state abbreviation, which is a
    // primary query modifier in that market and absent from the shared template, and it names
    // the ten-day horizon Americans actually search for instead of the sixteen-day one that
    // belongs to the German market. Undefined everywhere else, so nothing changes outside the
    // United States. See lib/seo/us-city-copy (usCityTitle).
    // Capitals and world cities outside the United States get a third branch, for the same
    // reason as the US one and from the same kind of measurement: their English title names no
    // country, while every competing SERP title does, and it advertises a "16-Day" horizon that
    // not one of 221 capitals' autocomplete lists contains. See lib/seo/capital-city-copy
    // (capitalCityTitle). Undefined everywhere else, including the US, which usCityTitle owns.
    // UK places get a fourth branch. The shared template advertised a "16-Day" horizon on every
    // British page, and that term appears in the autocomplete of exactly ONE of the 96 UK cities
    // measured — the British horizon word is FOURTEEN days (91 of 96), which is also the phrase
    // the BBC uses in its own sitelinks. It is not the American ten either. gbCityTitle also adds
    // ", UK" for the 43 cities where the market demonstrably types it, which is mostly the names
    // with a larger American twin. See lib/seo/gb-city-copy (gbCityTitle).
    // Egypt, Libya, Mauritania and Western Sahara get a fifth branch, and this one is about the
    // TAIL rather than the horizon word alone. Measured over all 286 places of that layer, the
    // shared template spends its whole tail on terms the market does not type: `hourly` is 4 of
    // 286 and "16" is 0 of 286, while 169 of the 286 delivered titles are cut to exactly "Today,
    // Hourly" and so carry nothing else at all. The horizon this market asks for is THIRTY days,
    // which no indexable page here can serve (/long-range-forecast is retired), so the title
    // names fourteen — the broader figure by place count and one the sixteen-day forecast does
    // keep. It also adds ", Egypt" / ", Libya" / ", Mauritania" for the 48 places whose own
    // autocomplete puts the country inside their top ten, which is the same finding gbCityTitle
    // made for ", UK". See lib/seo/nafrica-en-city-copy (naCityTitle).
    const title = clampTitle(usCityTitle(r.city.name, "en", r.city) ?? gbCityTitle(r.city.name, "en", r.city) ?? auCityTitle(r.city.name, "en", r.city) ?? naCityTitle(r.city.name, "en", r.city) ?? capitalCityTitle(r.city.name, "en", r.city) ?? t.metaTitle(label));
    // Lead with the hand-written profile where one exists (capitals, metropolises, holiday
    // destinations); composeMetaDesc cuts it at a clause boundary and keeps the intent template.
    const description = composeMetaDesc(cityDescOverride(r.city, "en", r.city.name), t.metaDesc(r.city.name, country));
    const canonical = `${SITE_URL}${basePath}`;
    const robots = bareCityPathRobots(citySegs) ?? primaryCityRobots(r.city, hasForecastData(await getForecastCached(r.city.lat, r.city.lon, r.city.timezone)), PRIMARY_CITY_MIN_POP);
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
  const reg = regionFirst ?? (variant ? null : await resolveRegionOnce(slug));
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
  // ── AUSFALLWEICHE (10.10.2026) ─────────────────────────────────────────────────────────────
  // Steht der Ortsspeicher fest als unerreichbar, fuehrt der normale Weg nur zweimal gegen
  // dieselbe Wand: resolveCityDbSafe und resolveCityServerOnce fragen BEIDE den Speicher, beide
  // mit Wiederholungen. Stattdessen genau EINE Geocode-Abfrage mit harter Frist, die den
  // Speicher gar nicht anfasst. Greift sie nicht, bleibt es beim 5xx — siehe Kettenende.
  const outage = placeStoreOutage();
  const fb = outage
    ? await resolveCityGeocodeCappedOnce(citySegs)
    : (reg ? null : ((await resolveCityDbSafe(citySegs)) ?? (await resolveCityServerOnce(citySegs))));
  if (fb) {
    const country = countryName(fb.countryCode);
    const basePath = cityPath(fb);
    const canonical = `${SITE_URL}${basePath}${variant ? `/${variant}` : ""}`;
    // The capital branch belongs HERE TOO, and local verification is what showed it: with the
    // place store unavailable this fallback is the branch that answers, and it served
    // "Cairo Weather — Today, Hourly & 16-Day Forecast" while /air-quality/egypt/cairo next to
    // it already carried the new title. That is not only a dev-environment detail — this path
    // is what a crawler gets during a store outage, and the api wedged for two and three
    // quarter hours on 06.10.2026. A degraded render that also reverts the title is the case
    // lib/seo (crawler-sieht-degradierten-render) exists to avoid. Since 08.10.2026 the variant
    // pages go through the same door on both branches: leaving them on the shipped template here
    // would reinstate exactly the split this comment was written about, one branch down.
    const title = clampTitle(variant
      ? (auViewTitle(variant, fb.name, "en", fb)
        ?? capitalViewTitle(variant, fb.name, "en", fb) ?? VARIANT_META.metaTitle[variant](fb.name))
      : (usCityTitle(fb.name, "en", fb) ?? gbCityTitle(fb.name, "en", fb) ?? auCityTitle(fb.name, "en", fb) ?? naCityTitle(fb.name, "en", fb) ?? capitalCityTitle(fb.name, "en", fb) ?? seoDict("en").metaTitle(fb.name)));
    const description = windowVariantDescription(variant, "en", fb, variant ? VARIANT_META.metaDesc[variant](fb.name, country) : seoDict("en").metaDesc(fb.name, country));
    const robots = bareCityPathRobots(citySegs) ?? primaryCityRobots(fb, hasForecastData(await getForecastCached(fb.lat, fb.lon, fb.timezone)), variant ? VARIANT_MIN_POP : PRIMARY_CITY_MIN_POP);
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
  // Nichts aufgeloest — und ab hier wird unterschieden, WARUM. Ein 500 sagt dem Crawler "komm
  // wieder", ein 404 sagt ihm, die Seite existiere nicht; fuer eine Stoerung ist nur das erste
  // richtig, und auf der meistbesuchten Route der Seite ist es der teurere Unterschied.
  if (outage) throw outage;
  return { title: "Weather — location not found" };
}

export default async function CityWeatherPage({ params }: Props) {
  const { slug } = await params;
  const { variant, citySegs } = parse(slug);
  const r = await resolveCityLooseOnce(citySegs);
  // A loose city hit that is NOT the slug that was asked for is either a legitimate alias
  // (muenchen → munich) or a REGION HUB the city resolver captured. Only resolveRegion tells them
  // apart, and it runs ONLY for that mismatching minority — every URL the sitemap emits matches by
  // construction. If no region claims the path, the alias stands exactly as before.
  const regionFirst = !variant && r && (!cityHitMatchesSlug(r.city, citySegs) || cityHitYieldsToRegion(r.city)) ? await resolveRegionOnce(slug) : null;
  if (regionFirst) return <RegionHub region={regionFirst} lang="en" />;
  if (r) return <CityWeather city={r.city} lang="en" variant={variant ?? undefined} />;
  if (!variant) {
    const reg = await resolveRegionOnce(slug);
    if (reg) return <RegionHub region={reg} lang="en" />;
  }
  // ── AUSFALLWEICHE (10.10.2026) ─────────────────────────────────────────────────────────────
  // Steht der Ortsspeicher fest als unerreichbar, fuehrt der normale Weg nur zweimal gegen
  // dieselbe Wand: resolveCityDbSafe und resolveCityServerOnce fragen BEIDE den Speicher, beide
  // mit Wiederholungen. Stattdessen genau EINE Geocode-Abfrage mit harter Frist, die den
  // Speicher gar nicht anfasst. Greift sie nicht, bleibt es beim 5xx — siehe Kettenende.
  const outage = placeStoreOutage();
  const fb = outage
    ? await resolveCityGeocodeCappedOnce(citySegs)
    : ((await resolveCityDbSafe(citySegs)) ?? (await resolveCityServerOnce(citySegs)));
  if (fb) return <CityWeather city={fb} lang="en" variant={variant ?? undefined} />;
  // Nichts aufgeloest — und ab hier wird unterschieden, WARUM. Ein 500 sagt dem Crawler "komm
  // wieder", ein 404 sagt ihm, die Seite existiere nicht; fuer eine Stoerung ist nur das erste
  // richtig, und auf der meistbesuchten Route der Seite ist es der teurere Unterschied.
  if (outage) throw outage;
  // Der Pfad hat nichts getroffen. War das EINE Segment der Slug eines Landes, bekommt
  // die Nicht-gefunden-Seite den Verweis auf /country/<slug> statt eine Sackgasse zu sein —
  // Messung und Begruendung an `countrySlugHint`. Sonst bleibt es beim gebrandeten 404.
  const hint = countrySlugHint(citySegs);
  if (hint) return <NotFoundView countryHint={hint} />;
  notFound();
}
