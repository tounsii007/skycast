// Server-side data + <head> + JSON-LD for the /weather-cities directory hub. Shared by the bare
// /weather-cities route and its /<lang>/ twin, so both build the same grouped country roster from
// one set of DB calls and localize the metadata/JSON-LD from the dir.* hub strings (which ship in
// all 33 languages). Mirrors beach-hub.ts / ski-hub.ts.
import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";
import { hubStrings, hubStringRaw, hasHubLocale } from "@/lib/seo/hub-i18n";
import { absoluteTitle, fullWidthTitle } from "@/lib/seo/title-clamp";
import { localizedHreflang, OG_LOCALE, type PageLang } from "@/lib/seo/i18n-seo";
import { collectionPageLd, itemListLd, trailLd, faqLd, jsonLdScript } from "@/lib/seo/jsonld";
import { ogCityImage } from "@/lib/seo/og-url";
import { countrySlug, citySlug } from "@/lib/seo/place-format";
import { topCitiesOf, topWorldCities, cityCounts } from "@/lib/db/seo";
import { DIRECTORY_CC, CITIES_PER_COUNTRY } from "@/lib/seo/cities-showcase";
import type { DirGroup, DirCity } from "@/components/seo/CitiesDirectory";
import { uniqueCityTargets } from "@/lib/directory-cities";

const PATH = "/weather-cities";

/** The curated country roster, each with its most-populous / curated cities — the grouped
 *  "browse by country" bridge. One bulk cityCounts() call + per-country top lists in parallel. */
export async function buildCitiesGroups(): Promise<DirGroup[]> {
  const counts = await cityCounts();
  const groups = await Promise.all(
    DIRECTORY_CC.map(async (cc): Promise<DirGroup | null> => {
      const cs = countrySlug(cc);
      const cities: DirCity[] = (await topCitiesOf(cc, CITIES_PER_COUNTRY)).map((c) => {
        const slug = c.slug ?? citySlug(c);
        return { name: c.name, cc, slug, path: `/weather/${cs}/${slug}`, lat: c.lat, lon: c.lon };
      });
      return cities.length ? { cc, countrySlug: cs, count: counts[cc] ?? 0, cities: uniqueCityTargets(cities) } : null;
    }),
  );
  return groups.filter((g): g is DirGroup => g !== null);
}

/** The most-populous cities worldwide — the "Popular cities" quick row (flags + links). */
export async function buildPopularCities(): Promise<DirCity[]> {
  return uniqueCityTargets((await topWorldCities(24)).map((c) => {
    const slug = c.slug ?? citySlug(c);
    return { name: c.name, cc: c.countryCode, slug, path: `/weather/${countrySlug(c.countryCode)}/${slug}`, lat: c.lat, lon: c.lon };
  }));
}

/**
 * Localized <head> for the directory hub. A natively translated language gets a SELF-canonical
 * (/<lang>/weather-cities) and a reciprocal hreflang cluster, so it is indexed under its own
 * native title; anything else canonicalises back to the English /weather-cities. Every dir.*
 * string already ships in all 33 languages, so no language falls back to English here.
 */
export function citiesHubMetadata(lang: string): Metadata {
  const t = hubStrings(lang);
  const translated = lang !== "en" && hasHubLocale(lang);
  const canonical = `${SITE_URL}${translated ? `/${lang}` : ""}${PATH}`;
  // UNGEKLAMMERT nachschlagen und selbst budgetieren. `hubStrings` haette den Titel auf 49
  // Spalten geklammert und damit den Schwanz weggeworfen, in dem der Suchbegriff steht: aus
  // „Weather by City — City Directory for Every Country" wurde ausgeliefert „Weather by City"
  // (gemessen an der Produktion 02.10.2026, 30 Zeichen inklusive Marke, die halbe Zeile leer).
  // absoluteTitle budgetiert den eigenen Text auf die volle Breite und haengt die Marke nur an,
  // wenn sie noch passt — siehe ActivityRanking, dort steht die Messung dahinter.
  const rawTitle = hubStringRaw(lang, "dir.metaTitle");
  const title = absoluteTitle(rawTitle);
  // Die Social-Felder bekommen keine Marke angehaengt, also auch keinen Markenabzug.
  const socialTitle = fullWidthTitle(rawTitle);
  const description = t("dir.metaDesc");
  const images = ogCityImage(t("dir.crumb"), "", translated ? lang : "en", socialTitle, { kind: "cities" });
  return {
    // `absolute`, weil absoluteTitle bereits entschieden hat, ob die Marke passt — ohne das
    // haengt die Wurzelvorlage sie ein zweites Mal an.
    title: { absolute: title },
    description,
    alternates: { canonical, languages: localizedHreflang(PATH, SITE_URL, hasHubLocale) },
    openGraph: { title: socialTitle, description, url: canonical, siteName: "Weathervio", locale: OG_LOCALE[(translated ? lang : "en") as PageLang], type: "website", images },
    twitter: { card: "summary_large_image", title: socialTitle, description, images },
  };
}

/** Server-rendered JSON-LD (Breadcrumb + CollectionPage + city ItemList + FAQ) in the route
 *  language. The FAQ list mirrors the five entries CitiesDirectory renders. */
export function citiesHubLd(lang: string, groups: DirGroup[]): string {
  const t = hubStrings(lang);
  const translated = lang !== "en" && hasHubLocale(lang);
  const prefix = translated ? `/${lang}` : "";
  return jsonLdScript([
    trailLd([{ name: t("home"), url: prefix ? `${prefix}/` : "/" }, { name: t("dir.crumb"), url: `${prefix}${PATH}` }]),
    collectionPageLd({ path: `${prefix}${PATH}`, name: t("dir.h1"), description: t("dir.intro"), inLanguage: translated ? lang : "en" }),
    // City-first ItemList — the actual city links the directory renders (the crawl bridge), NOT
    // the ~200 country hubs (those are /weather-countries' list). Prefixed for the localized twin.
    itemListLd(t("dir.h1"), groups.flatMap((g) => g.cities.map((c) => ({ name: c.name, url: `${prefix}${c.path}` })))),
    faqLd([1, 2, 3, 4, 5].map((n) => ({ q: t(`dir.faqQ${n}`), a: t(`dir.faqA${n}`) }))),
  ]);
}
