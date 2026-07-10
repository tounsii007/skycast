import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { hubStrings, hasHubLocale } from "@/lib/seo/hub-i18n";
import { collectionPageLd, itemListLd, trailLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { ogCityImage } from "@/lib/seo/og-url";
import { localizedHreflang } from "@/lib/seo/i18n-seo";
import { countryName, countrySlug, citySlug, topCitiesOf, topWorldCities, cityCountOf } from "@/lib/seo/locations";
import { DIRECTORY_CC, CITIES_PER_COUNTRY } from "@/lib/seo/cities-showcase";
import { CitiesDirectory, type DirGroup, type DirCity } from "@/components/seo/CitiesDirectory";

export const revalidate = 86400;

// The curated country roster, each with its most-populous / curated cities — the grouped
// "browse by country" bridge. Built once per regeneration from the SEO dataset.
function buildGroups(): DirGroup[] {
  const out: DirGroup[] = [];
  for (const cc of DIRECTORY_CC) {
    const cs = countrySlug(cc);
    const cities: DirCity[] = topCitiesOf(cc, CITIES_PER_COUNTRY).map((c) => ({
      name: c.name,
      cc,
      slug: citySlug(c),
      path: `/weather/${cs}/${citySlug(c)}`,
      lat: c.lat,
      lon: c.lon,
    }));
    if (cities.length) out.push({ cc, countrySlug: cs, count: cityCountOf(cc), cities });
  }
  return out;
}

// The most-populous cities worldwide — the "Popular cities" quick row (flags + links).
function buildPopular(): DirCity[] {
  return topWorldCities(24).map((c) => ({
    name: c.name,
    cc: c.countryCode,
    slug: citySlug(c),
    path: `/weather/${countrySlug(c.countryCode)}/${citySlug(c)}`,
    lat: c.lat,
    lon: c.lon,
  }));
}

// EN metadata (x-default). The visible directory is client-localized to the app language
// (see CitiesDirectory); the bare /cities page is the single indexable directory hub, with
// /<lang>/cities alternates carrying the localized copy.
export function generateMetadata(): Metadata {
  const t = hubStrings("en");
  const title = t("dir.metaTitle");
  const description = t("dir.metaDesc");
  const canonical = `${SITE_URL}/cities`;
  return {
    title,
    description,
    alternates: { canonical, languages: localizedHreflang("/cities", SITE_URL, hasHubLocale) },
    openGraph: { title, description, url: canonical, siteName: "Weathervio", type: "website", images: ogCityImage(t("dir.crumb"), "", "en", title) },
    twitter: { card: "summary_large_image", title, description, images: ogCityImage(t("dir.crumb"), "", "en", title) },
  };
}

export default function CitiesDirectoryPage() {
  const groups = buildGroups();
  const popular = buildPopular();
  const t = hubStrings("en");
  const ld = jsonLdScript([
    trailLd([{ name: t("home"), url: "/" }, { name: t("dir.crumb"), url: "/cities" }]),
    collectionPageLd({ path: "/cities", name: t("dir.h1"), description: t("dir.intro"), inLanguage: "en" }),
    // The directory is, structurally, a collection of per-country weather hubs (the 500 city
    // links below are the HTML crawl bridge). Mirrors the /countries ItemList shape.
    itemListLd(t("dir.byCountry"), groups.map((g) => ({ name: countryName(g.cc), url: `/country/${g.countrySlug}` }))),
    faqLd([
      { q: t("dir.faqQ1"), a: t("dir.faqA1") },
      { q: t("dir.faqQ2"), a: t("dir.faqA2") },
      { q: t("dir.faqQ3"), a: t("dir.faqA3") },
    ]),
  ]);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <CitiesDirectory groups={groups} popular={popular} />
    </>
  );
}
