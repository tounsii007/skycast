import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL } from "@/lib/site";
import { hubStrings } from "@/lib/seo/hub-i18n";
import { collectionPageLd, itemListLd, trailLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { ogCityImage } from "@/lib/seo/og-url";
import { selfHreflang } from "@/lib/seo/i18n-seo";
import { countrySlug, citySlug } from "@/lib/seo/place-format";
import { topCitiesOf, topWorldCities, cityCounts } from "@/lib/db/seo";
import { DIRECTORY_CC, CITIES_PER_COUNTRY } from "@/lib/seo/cities-showcase";
import { CitiesDirectory, type DirGroup, type DirCity } from "@/components/seo/CitiesDirectory";

export const revalidate = 86400;

// The curated country roster, each with its most-populous / curated cities — the grouped
// "browse by country" bridge. Performant: the distinct-place counts come from ONE bulk
// cityCounts() call, and the per-country top-city lists resolve in parallel (Promise.all).
async function buildGroups(): Promise<DirGroup[]> {
  const counts = await cityCounts();
  const groups = await Promise.all(
    DIRECTORY_CC.map(async (cc): Promise<DirGroup | null> => {
      const cs = countrySlug(cc);
      const cities: DirCity[] = (await topCitiesOf(cc, CITIES_PER_COUNTRY)).map((c) => {
        const slug = c.slug ?? citySlug(c);
        return { name: c.name, cc, slug, path: `/weather/${cs}/${slug}`, lat: c.lat, lon: c.lon };
      });
      return cities.length ? { cc, countrySlug: cs, count: counts[cc] ?? 0, cities } : null;
    }),
  );
  return groups.filter((g): g is DirGroup => g !== null);
}

// The most-populous cities worldwide — the "Popular cities" quick row (flags + links).
async function buildPopular(): Promise<DirCity[]> {
  return (await topWorldCities(24)).map((c) => {
    const slug = c.slug ?? citySlug(c);
    return { name: c.name, cc: c.countryCode, slug, path: `/weather/${countrySlug(c.countryCode)}/${slug}`, lat: c.lat, lon: c.lon };
  });
}

// EN metadata (x-default). The visible directory is client-localized to the app language
// (see CitiesDirectory), but there is NO /<lang>/cities route — so hreflang must be
// SELF-referential only (x-default + en → /cities). Announcing /<lang>/cities alternates
// (localizedHreflang) pointed every non-EN alternate at a 404. Matches /countries, /about, ….
export function generateMetadata(): Metadata {
  const t = hubStrings("en");
  const title = t("dir.metaTitle");
  const description = t("dir.metaDesc");
  const canonical = `${SITE_URL}/weather-cities`;
  return {
    title,
    description,
    alternates: { canonical, languages: selfHreflang(canonical, SITE_URL) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website", images: ogCityImage(t("dir.crumb"), "", "en", title) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(t("dir.crumb"), "", "en", title) },
  };
}

export default async function CitiesDirectoryPage() {
  const groups = await buildGroups();
  const popular = await buildPopular();
  const t = hubStrings("en");
  const ld = jsonLdScript([
    trailLd([{ name: t("home"), url: "/" }, { name: t("dir.crumb"), url: "/weather-cities" }]),
    collectionPageLd({ path: "/weather-cities", name: t("dir.h1"), description: t("dir.intro"), inLanguage: "en" }),
    // City-first ItemList: enumerate the actual CITY links the directory renders (the crawl
    // bridge), NOT the ~200 /country/<slug> hubs — those are /weather-countries' ItemList, and
    // duplicating them here made the two hubs' structured data identical. This list now matches
    // the visible page and gives search engines a distinct city-level entry point.
    itemListLd(t("dir.h1"), groups.flatMap((g) => g.cities.map((c) => ({ name: c.name, url: c.path })))),
    // Mirrors the FAQ the directory RENDERS — structured data that describes questions the page
    // doesn't show is a rich-result violation, so these two lists move together.
    faqLd([1, 2, 3, 4, 5].map((n) => ({ q: t(`dir.faqQ${n}`), a: t(`dir.faqA${n}`) }))),
  ]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <CitiesDirectory groups={groups} popular={popular} />
      {/* Role-clarifying cross-link → distinguishes this city-first directory from the
          country-first /countries hub (reduces internal browse-intent cannibalisation). */}
      <p className="mt-5 text-sm text-ink-soft">
        Prefer to start from a whole country? Browse{" "}
        <Link href="/weather-countries" className="font-medium text-brand hover:underline">weather by country</Link>.
      </p>
    </>
  );
}
